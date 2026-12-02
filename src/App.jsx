import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import CommercialQuoteDocument from './CommercialQuoteDocument.jsx';
import ModalSurface from './ModalSurface.jsx';
import QuoteSignature from './QuoteSignature.jsx';
import {acceptanceStatus,acceptanceContent,canAcceptDocument,recordAcceptance,applyAcceptance,documentWorkflowStatus} from './quote-acceptance.js';
import { downloadCommercialPdf } from './commercial-pdf.js';
import { documentReadiness, documentIssuer, documentFolio, nextDocumentFolio, prepareNewCommercialData } from './commercial-document.js';
import { LEGAL_TERMS_VERSION } from '../legal-config.js';

function formatProfileIdentity(account, company) {
  const explicitUser = [
    company?.ownerName,
    company?.representative,
    company?.contactName,
    account?.name,
    account?.fullName,
  ].find((v) => typeof v === 'string' && v.trim().length > 0);

  let userLabel = explicitUser ? explicitUser.trim() : '';
  if (!userLabel && typeof account?.email === 'string' && account.email.includes('@')) {
    const rawHandle = account.email.split('@')[0].replace(/[0-9]+$/g, '');
    const parts = rawHandle.split(/[._-]+/).filter(Boolean);
    if (parts.length >= 2) {
      userLabel = `${parts[0].charAt(0).toUpperCase()}${parts[0].slice(1)} ${parts[1].charAt(0).toUpperCase()}.`;
    } else if (parts.length === 1) {
      userLabel = `${parts[0].charAt(0).toUpperCase()}${parts[0].slice(1)}`;
    }
  }
  if (!userLabel) userLabel = 'Usuario';

  const companyLabel = typeof company?.name === 'string' && company.name.trim()
    ? company.name.trim()
    : 'Configurar empresa';

  const initial = (userLabel || companyLabel || 'C').trim().charAt(0).toUpperCase();
  return { userLabel, companyLabel, initial };
}
import { 
  FileText, 
  Plus, 
  Trash2, 
  Mic, 
  Printer, 
  Send, 
  Users, 
  Package, 
  Settings, 
  SlidersHorizontal,
  X, 
  Search, 
  Info,
  Phone, 
  MapPin, 
  PenTool, 
  Upload, 
  Image as ImageIcon, 
  RotateCcw,
  AlertTriangle,
  Copy,
  ArrowRightLeft,
  Check,
  ShieldCheck,
  Calculator,
  ExternalLink, 
  CreditCard,
  Award,
  WifiOff,
  Wifi,
  ArrowLeft,
  LogOut,
  MoreVertical,
  LayoutDashboard,
  Bell,
  PanelLeft,
  Eye,
  EyeOff
} from 'lucide-react';
import { CATALOG_CATEGORIES, catalogItemsToQuoteLines, suggestCatalogCategory } from './catalog-import.js';
import { parseSmartQuoteDraft } from './quote-ai-draft-parser.js';
import WaterproofQuotePanel from './WaterproofQuotePanel.jsx';
import WaterproofLibrary from './WaterproofLibrary.jsx';
import QuoteReview from './QuoteReview.jsx';
import EditorToolDialog from './EditorToolDialog.jsx';
import RoofPhotoDiagnosisPanel from './RoofPhotoDiagnosisPanel.jsx';
import WarehouseOrderModal from './WarehouseOrderModal.jsx';
import WarrantyPolicyModal from './WarrantyPolicyModal.jsx';
import { syncPhotoDiagnosisMetadata } from './quote-differentiators-pro.js';
import './editor-workbench.css';
import { configuredTemplates, parseWaterproofCommand, waterproofIssue } from './waterproofing.js';
import { buildThreeTierComparison } from './quote-differentiators.js';
import { saveWaterproofTemplate } from './waterproof-storage.js';
import { saveQuoteClient } from './quote-client-storage.js';
import { prepareQuotePhoto } from './quote-photo.js';
import { documentLineAmount, quoteTotals } from './quote-totals.js';
import { quoteLineAmount } from './surface-quote.js';
import './surface-quote.css';
import './waterproofing.css';
import './editor-continuous.css';
import './cotiq-legacy.css';
import PreservedRoofDocuments from './PreservedRoofDocuments.jsx';
import './cotiq-direction.css';

// OpenRouter elige un modelo gratuito disponible; así se evita depender de IDs retirados.
const AI_MODELS = [
  { id: 'openrouter-free', name: 'IA externa · disponibilidad no verificada' }
];

const EMPTY_COMPANY = {
  name: '',
  tagline: '',
  phone: '',
  email: '',
  rfc: '',
  address: '',
  bank: '',
  clabe: '',
  bankHolder: '',
  logo: '',
  defaultTerms: '',
  signatureIssuer: ''
};

function createQuoteId() {
  if (globalThis.crypto?.randomUUID) return `COT-${globalThis.crypto.randomUUID()}`;
  return `COT-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function buildEmptyQuote(defaultIssuerSignature = '') {
  return {
    id: createQuoteId(),
    type: 'Cotización',
    status: 'Borrador',
    date: new Date().toLocaleDateString('es-MX', { year: 'numeric', month: 'short', day: 'numeric' }),
    validityDays: '',
    inflationClause: false,
    residentialDraft: true,
    executionDays: '',
    clientName: '',
    clientContact: '',
    clientPhone: '',
    clientEmail: '',
    clientRfc: '',
    projectLocation: '',
    scope: '',
    exclusions: '',
    warrantyInfo: '',
    paymentMilestones: '',
    items: [{ id: Date.now(), quantity: 1, unit: 'Servicio', description: '', unitPrice: '' }],
    photos: [],
    advancePercent: '',
    discount: '0',
    includeIVA: true,
    signatureClient: '',
    signatureIssuer: defaultIssuerSignature || ''
  };
}

function quoteHasMeaningfulContent(quote) {
  if (!quote || typeof quote !== 'object') return false;
  return Boolean(
    quote.waterproof ||
    (quote.clientName || '').trim() ||
    (quote.scope || '').trim() ||
    (quote.items || []).some(
      (i) => (i.description || '').trim() !== '' || Number(i.unitPrice || 0) > 0
    )
  );
}

async function readApiResponse(response, fallbackMessage) {
  const responseText = await response.text();
  let data = {};

  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      throw new Error(`${fallbackMessage} El servidor respondió con un formato inesperado (HTTP ${response.status}).`);
    }
  }

  if (!response.ok) {
    const diagnostic = data.diagnostic;
    const diagnosticDetails = diagnostic
      ? [
        `HTTP ${diagnostic.status}`,
        diagnostic.errorCode,
        diagnostic.providerMessage,
        ...(Array.isArray(diagnostic.causes)
          ? diagnostic.causes.map((cause) => [cause.code, cause.description].filter(Boolean).join(': '))
          : [])
      ].filter(Boolean).join(' | ')
      : '';
    const message = data.error || `${fallbackMessage} (HTTP ${response.status}).`;
    throw new Error(diagnosticDetails ? `${message} Diagnóstico de Mercado Pago: ${diagnosticDetails}` : message);
  }

  if (!responseText) {
    throw new Error(`${fallbackMessage} El servidor devolvió una respuesta vacía.`);
  }

  return data;
}

function normalizePendingOfflineQuotes(value) {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) => {
    if (typeof entry === 'string') return [{ id: entry, userId: null }];
    if (entry && typeof entry.id === 'string') {
      return [{ id: entry.id, userId: typeof entry.userId === 'string' ? entry.userId : null }];
    }
    return [];
  });
}

function readMigratedLocalStorage(key, previousKey) {
  let value = localStorage.getItem(key);
  if (value === null) {
    value = localStorage.getItem(previousKey);
    if (value !== null) localStorage.setItem(key, value);
  }
  return value;
}

function loadCompanyForAccount(accountId) {
  try {
    if (!accountId) {
      const guestSaved = localStorage.getItem('cotiq_company_guest');
      return guestSaved ? { ...EMPTY_COMPANY, ...JSON.parse(guestSaved) } : { ...EMPTY_COMPANY };
    }
    const key = `cotiq_company_${accountId}`;
    const accountSaved = localStorage.getItem(key);
    if (accountSaved) {
      return { ...EMPTY_COMPANY, ...JSON.parse(accountSaved) };
    }
    const legacySaved = readMigratedLocalStorage('cotiq_company', 'pf_company');
    if (legacySaved) {
      const parsed = { ...EMPTY_COMPANY, ...JSON.parse(legacySaved) };
      localStorage.setItem(key, JSON.stringify(parsed));
      return parsed;
    }
  } catch (e) {
    console.error('Error al cargar datos de empresa:', e);
  }
  return { ...EMPTY_COMPANY };
}

function resolveFolioConflict(quote, accountQuotes, accountId) {
  const nextOwner = accountId ? { ...quote, ownerAccountId: String(accountId) } : { ...quote };
  const currentFolio = documentFolio(nextOwner);
  const hasConflict = Boolean(currentFolio) && (accountQuotes || []).some(
    (q) => q.id !== nextOwner.id && documentFolio(q) === currentFolio
  );
  if (hasConflict || (!currentFolio && quoteHasMeaningfulContent(nextOwner))) {
    return { ...nextOwner, folio: nextDocumentFolio(accountQuotes || []) };
  }
  return nextOwner;
}

export default function App() {
  const [activeTab, setActiveTab] = useState(() => {
    try {
      const savedDraft = localStorage.getItem('cotiq_active_draft');
      const savedView = localStorage.getItem('cotiq_active_view');
      if (savedDraft && ['editor', 'preview', 'client_web'].includes(savedView)) {
        return 'quotes';
      }
    } catch {}
    return 'dashboard';
  });
  const [globalSearch, setGlobalSearch] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showAlertsPopover, setShowAlertsPopover] = useState(false);
  const [viewMode, setViewMode] = useState(() => {
    try {
      const savedDraft = localStorage.getItem('cotiq_active_draft');
      const savedView = localStorage.getItem('cotiq_active_view');
      if (savedDraft && ['editor', 'preview', 'client_web'].includes(savedView)) {
        return savedView;
      }
    } catch {}
    return 'list';
  }); 
  const [statusFilter, setStatusFilter] = useState('todos');
  const [openCardMenuId, setOpenCardMenuId] = useState(null);

  // Estado para almacenar qué modelo de IA se encuentra seleccionado
  const [selectedAiModel, setSelectedAiModel] = useState(AI_MODELS[0].id);

  // Estado del Sistema de Licencias Funcional
  const [userPlan, setUserPlan] = useState('gratis');
  const [creditsRemaining, setCreditsRemaining] = useState(0);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [resumeReviewAfterAuth, setResumeReviewAfterAuth] = useState(false);
  const [selectedPlanToBuy, setSelectedPlanToBuy] = useState(null);
  const [account, setAccount] = useState(null);
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);
  const [pendingOfflineQuotes, setPendingOfflineQuotes] = useState([]);
  const [isSyncingOfflineQuotes, setIsSyncingOfflineQuotes] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [showAuthPassword, setShowAuthPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [legalAccepted, setLegalAccepted] = useState(false);

  // Estado de Empresa (Emisor) aislado por cuenta
  const [company, setCompany] = useState(() => ({ ...EMPTY_COMPANY }));

  const [showClientModal, setShowClientModal] = useState(false);
  const [showCatalogModal, setShowCatalogModal] = useState(false);
  const [waterproofPending, setWaterproofPending] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewSaveError, setReviewSaveError] = useState('');
  const [editorTool, setEditorTool] = useState(null);
  const [voiceFeedback, setVoiceFeedback] = useState('');
  const [isProcessingPrompt, setIsProcessingPrompt] = useState(false);
  const [waterproofVoiceRequest, setWaterproofVoiceRequest] = useState(null);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  const [signatureTarget, setSignatureTarget] = useState('client');

  const catalogFileInputRef = useRef(null);
  const quoteFileInputRef = useRef(null);
  const recognitionRef = useRef(null);
  const isSyncingOfflineQuotesRef = useRef(false);

  const [newClient, setNewClient] = useState({ name: '', contact: '', phone: '', email: '', rfc: '', location: '' });
  const [clientSearch, setClientSearch] = useState('');

  const [newCatalogItem, setNewCatalogItem] = useState({ concept: '', unit: 'Servicio', price: '', category: 'Otros' });
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogCategoryFilter, setCatalogCategoryFilter] = useState('Todas');
  const [catalogImportCandidates, setCatalogImportCandidates] = useState([]);
  const [catalogImportError, setCatalogImportError] = useState('');
  const [catalogImportProgress, setCatalogImportProgress] = useState('');
  const [isImportingCatalog, setIsImportingCatalog] = useState(false);
  const [quoteImportError, setQuoteImportError] = useState('');
  const [quoteImportProgress, setQuoteImportProgress] = useState('');
  const [isImportingQuote, setIsImportingQuote] = useState(false);

  const [clients, setClients] = useState([]);
  const [catalog, setCatalog] = useState([]);

  const [quotes, setQuotes] = useState([]);

  // Calculadora Privada de Margen
  const [costMaterials, setCostMaterials] = useState('');
  const [costLabor, setCostLabor] = useState('');

  // Cotización Activa (restaura borrador en curso si se recargó la página o al volver de otra app)
  const [activeQuote, setActiveQuote] = useState(() => {
    try {
      const savedDraft = localStorage.getItem('cotiq_active_draft');
      if (savedDraft) {
        const parsed = JSON.parse(savedDraft);
        if (parsed && typeof parsed === 'object' && parsed.id) return parsed;
      }
    } catch {}
    return buildEmptyQuote();
  });

  const [smartPromptText, setSmartPromptText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [toast, setToast] = useState('');
  const displayedQuoteId=useRef(activeQuote.id);
  const displayedQuote=useRef(activeQuote);
  useLayoutEffect(()=>{displayedQuote.current=activeQuote;},[activeQuote]);
  useLayoutEffect(()=>{displayedQuoteId.current=activeQuote.id;},[activeQuote.id]);
  const [toastTone,setToastTone]=useState('status');
  const [companySaveState,setCompanySaveState]=useState('idle');
  const toastTimer=useRef(null);
  useEffect(()=>()=>clearTimeout(toastTimer.current),[]);

  // Cerrar menú contextual de tarjetas al hacer clic fuera
  useEffect(() => {
    if (!openCardMenuId) return undefined;
    const handleOutsideClick = () => setOpenCardMenuId(null);
    window.addEventListener('click', handleOutsideClick);
    return () => window.removeEventListener('click', handleOutsideClick);
  }, [openCardMenuId]);

  // Autoguardado automático en localStorage con debounce de 400ms para máxima fluidez al escribir
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        if (viewMode !== 'list' || quoteHasMeaningfulContent(activeQuote)) {
          localStorage.setItem('cotiq_active_draft', JSON.stringify(activeQuote));
          localStorage.setItem('cotiq_active_view', viewMode);
        } else {
          localStorage.removeItem('cotiq_active_draft');
          localStorage.removeItem('cotiq_active_view');
        }
      } catch (e) {
        console.error('No se pudo autoguardar el borrador activo:', e);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [activeQuote, viewMode]);

  useEffect(() => {
    const warn = event => {
      const saved = quotes.find(quote => quote.id === activeQuote.id);
      if (activeQuote.waterproof && JSON.stringify(saved) !== JSON.stringify(activeQuote)) { event.preventDefault(); event.returnValue = ''; }
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [activeQuote, quotes]);

  useEffect(() => {
    try {
      const savedAccountId = readMigratedLocalStorage('cotiq_account_id', 'pf_account_id');
      const savedClients = readMigratedLocalStorage('cotiq_clients', 'pf_clients');
      const savedCatalog = readMigratedLocalStorage('cotiq_catalog', 'pf_catalog');
      const savedQuotes = readMigratedLocalStorage('cotiq_quotes', 'pf_quotes');
      const savedPendingQuotes = readMigratedLocalStorage('cotiq_pending_quote_ids', 'pf_pending_quote_ids');

      const initialCompany = loadCompanyForAccount(savedAccountId);
      setCompany(initialCompany);

      let parsedQuotes = [];
      if (savedQuotes) {
        const parsed = JSON.parse(savedQuotes);
        if (Array.isArray(parsed)) {
          parsedQuotes = parsed;
          setQuotes(parsed);
        }
      }

      const initialAccountQuotes = parsedQuotes.filter((q) =>
        !savedAccountId ? q?.ownerAccountId === 'guest' : (!q?.ownerAccountId || q.ownerAccountId === savedAccountId)
      );

      setActiveQuote((curr) => {
        const withSignature = initialCompany?.signatureIssuer && !curr.signatureIssuer
          ? { ...curr, signatureIssuer: initialCompany.signatureIssuer }
          : curr;
        return resolveFolioConflict(withSignature, initialAccountQuotes, savedAccountId);
      });

      if (savedClients) {
        const parsed = JSON.parse(savedClients);
        if (Array.isArray(parsed)) setClients(parsed);
      }
      if (savedCatalog) {
        const parsed = JSON.parse(savedCatalog);
        if (Array.isArray(parsed)) {
          const categorizedCatalog = parsed.map((item) => ({
            ...item,
            category: item?.category || suggestCatalogCategory(item?.concept || '')
          }));
          setCatalog(categorizedCatalog);
        }
      }
      if (savedPendingQuotes) {
        const parsed = JSON.parse(savedPendingQuotes);
        setPendingOfflineQuotes(normalizePendingOfflineQuotes(parsed));
      }
      localStorage.removeItem('pf_plan');
      localStorage.removeItem('pf_credits');
      localStorage.removeItem('cotiq_plan');
      localStorage.removeItem('cotiq_credits');
    } catch (e) {
      console.error("Error al cargar memoria:", e);
    }
  }, []);

  useEffect(() => {
    const updateOnlineStatus = () => setIsOnline(navigator.onLine);
    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);
    return () => {
      window.removeEventListener('online', updateOnlineStatus);
      window.removeEventListener('offline', updateOnlineStatus);
    };
  }, []);

  // Aísla cotizaciones, clientes y catálogo por cuenta para que al cerrar sesión no queden visibles los datos de la cuenta anterior
  const activeAccountId = account?.id ? String(account.id) : null;
  const visibleQuotes = (quotes || []).filter((q) => {
    if (!activeAccountId) {
      return q?.ownerAccountId === 'guest';
    }
    return !q?.ownerAccountId || q.ownerAccountId === activeAccountId;
  });
  const visibleClients = (clients || []).filter((c) => {
    if (!activeAccountId) {
      return c?.ownerAccountId === 'guest';
    }
    return !c?.ownerAccountId || c.ownerAccountId === activeAccountId;
  });
  const scopedCatalog = (catalog || []).filter((cat) => {
    if (!activeAccountId) {
      return cat?.ownerAccountId === 'guest';
    }
    return !cat?.ownerAccountId || cat.ownerAccountId === activeAccountId;
  });

  const notify = (msg,tone='status') => {
    clearTimeout(toastTimer.current);
    setToast(msg);
    setToastTone(tone);
    if(tone!=='loading')toastTimer.current=setTimeout(() => setToast(''), 3000);
  };

  const handleCatalogFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setCatalogImportError('');
    setCatalogImportProgress('Preparando la lectura del archivo…');
    setIsImportingCatalog(true);
    try {
      const { importCatalogFile } = await import('./catalog-file-reader.js');
      const items = await importCatalogFile(file, setCatalogImportProgress);
      const newCandidates = items.map((item, index) => ({
        ...item,
        draftId: `${Date.now()}-${index}`
      }));

      setCatalogImportCandidates((prevCandidates) => [
        ...(Array.isArray(prevCandidates) ? prevCandidates : []),
        ...newCandidates
      ]);
      notify(`Se reconocieron ${newCandidates.length} concepto(s) del archivo.`);
    } catch (error) {
      console.error('No se pudo importar el archivo al catálogo:', error);
      setCatalogImportError(error.message || 'No se pudo leer el archivo. Inténtalo de nuevo.');
    } finally {
      setIsImportingCatalog(false);
      setCatalogImportProgress('');
      event.target.value = '';
    }
  };

  const handleQuoteFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setQuoteImportError('');
    setQuoteImportProgress('Preparando la lectura del archivo…');
    setIsImportingQuote(true);
    try {
      const { importCatalogFile } = await import('./catalog-file-reader.js');
      const items = await importCatalogFile(file, setQuoteImportProgress);
      const quoteLines = catalogItemsToQuoteLines(items)
        .map((item, index) => ({ ...item, id: Date.now() + index }));

      setActiveQuote((currentQuote) => {
        const existingItems = (currentQuote.items || []).filter(
          (item) => (item.description || '').trim() !== '' || Number(item.unitPrice || 0) > 0
        );
        return {
          ...currentQuote,
          items: existingItems.length > 0 ? [...existingItems, ...quoteLines] : quoteLines
        };
      });
      notify(`Se agregaron ${quoteLines.length} partidas. Revisa los conceptos y precios antes de guardar.`);
    } catch (error) {
      console.error('No se pudo importar el archivo a la cotización:', error);
      setQuoteImportError(error.message || 'No se pudo leer el archivo. Inténtalo de nuevo.');
    } finally {
      setIsImportingQuote(false);
      setQuoteImportProgress('');
      event.target.value = '';
    }
  };

  const saveCatalogImport = () => {
    const importedItems = catalogImportCandidates
      .filter((item) => item.concept.trim())
      .map((item, index) => ({
        id: Date.now() + index,
        ownerAccountId: activeAccountId || 'guest',
        concept: item.concept.trim(),
        unit: item.unit,
        price: item.price === '' || item.price === null ? null : Number(item.price),
        category: item.category
      }));
    if (importedItems.length === 0) return;

    const updated = [...importedItems, ...(catalog || [])];
    try {
      localStorage.setItem('cotiq_catalog', JSON.stringify(updated));
    } catch (error) {
      console.error('No se pudo guardar la importación del catálogo:', error);
      setCatalogImportError('No se pudieron guardar los conceptos en este dispositivo. Libera espacio e inténtalo de nuevo.');
      return;
    }
    setCatalog(updated);
    setCatalogImportCandidates([]);
    setCatalogImportError('');
    notify(`${importedItems.length} conceptos agregados al catálogo`);
  };

  const handleClearAccountCatalog = () => {
    if (scopedCatalog.length === 0) return;
    if (!window.confirm(`¿Eliminar los ${scopedCatalog.length} conceptos actuales de tu catálogo? Las cotizaciones ya emitidas conservan sus importes.`)) return;
    const remaining = (catalog || []).filter((cat) => {
      if (!activeAccountId) return cat?.ownerAccountId !== 'guest';
      return cat?.ownerAccountId && cat.ownerAccountId !== activeAccountId;
    });
    setCatalog(remaining);
    localStorage.setItem('cotiq_catalog', JSON.stringify(remaining));
    notify('Catálogo vaciado');
  };

  const handleClearAllStorage = () => {
    if (window.confirm("¿Deseas restablecer todos los datos guardados para iniciar 100% desde cero?")) {
      localStorage.clear();
      window.location.reload();
    }
  };

  const saveCompanyData = (newCompany) => {
    setCompany(newCompany);
    const storageKey = activeAccountId ? `cotiq_company_${activeAccountId}` : 'cotiq_company_guest';
    try {
      const serialized = JSON.stringify(newCompany);
      localStorage.setItem(storageKey, serialized);
      if (localStorage.getItem(storageKey) !== serialized) throw new Error('Escritura no verificada.');
      setCompanySaveState('saved');
      return true;
    } catch { setCompanySaveState('error');if(companySaveState!=='error')notify('Los cambios de empresa siguen visibles, pero no se guardaron. Revisa el espacio del navegador antes de salir.','error');return false; }
  };

  const saveQuotesList = (newQuotes) => {
    try {
      const serialized = JSON.stringify(newQuotes);
      localStorage.setItem('cotiq_quotes', serialized);
      if (localStorage.getItem('cotiq_quotes') !== serialized) throw new Error('No se pudo verificar el guardado.');
      setQuotes(newQuotes);
      return true;
    } catch (error) {
      if (error?.name === 'QuotaExceededError' || error?.code === 22) {
        console.error('Límite de almacenamiento local excedido:', error);
        notify('Espacio de almacenamiento local lleno. Reduce el tamaño o cantidad de fotos adjuntas.');
      } else {
        console.error('Error al guardar cotizaciones:', error);
        notify('No se pudo guardar en este navegador. Mantén abierto el documento y vuelve a intentar.');
      }
      return false;
    }
  };

  const savePendingOfflineQuotes = (pendingQuotes) => {
    setPendingOfflineQuotes(pendingQuotes);
    localStorage.setItem('cotiq_pending_quote_ids', JSON.stringify(pendingQuotes));
  };

  const openNewQuoteEditor = () => {
    setWaterproofVoiceRequest(null);
    setWaterproofPending(false);
    setReviewSaveError('');
    localStorage.removeItem('cotiq_active_draft');
    localStorage.removeItem('cotiq_active_view');
    setActiveQuote({
      ...buildEmptyQuote(company.signatureIssuer),
      ownerAccountId: account?.id ? String(account.id) : 'guest',
      folio: nextDocumentFolio(visibleQuotes),
      issuerSnapshot: structuredClone(company)
    });
    setCostMaterials('');
    setCostLabor('');
    setActiveTab('quotes');
    setViewMode('editor');
  };

  const applyAccountSnapshot = (user) => {
    const accountId = String(user.id);
    setAccount(user);
    localStorage.setItem('cotiq_account_id', accountId);
    const plan = ['vitalicia', 'creditos'].includes(user.plan) ? user.plan : 'gratis';
    const credits = Number(user.credits);
    setUserPlan(plan);
    setCreditsRemaining(credits);
    const userCompany = loadCompanyForAccount(accountId);
    setCompany(userCompany);
    setCompanySaveState('idle');

    let storedQuotes = quotes;
    try {
      const raw = localStorage.getItem('cotiq_quotes');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) storedQuotes = parsed;
      }
    } catch {}

    const accountQuotes = (storedQuotes || []).filter(
      (q) => !q?.ownerAccountId || q.ownerAccountId === accountId
    );

    setActiveQuote((curr) => {
      const withSig = userCompany.signatureIssuer && !curr.signatureIssuer
        ? { ...curr, signatureIssuer: userCompany.signatureIssuer }
        : curr;
      return resolveFolioConflict(withSig, accountQuotes, accountId);
    });
  };

  useEffect(() => {
    let active = true;

    fetch('/api/auth/me')
      .then(async (response) => {
        if (response.status === 401) {
          localStorage.removeItem('cotiq_account_id');
          if (active) setCompany(loadCompanyForAccount(null));
          return null;
        }
        const data = await readApiResponse(response, 'No se pudo comprobar la sesión.');
        return data.user;
      })
      .then((user) => {
        if (active && user) applyAccountSnapshot(user);
      })
      .catch((error) => {
        console.error('Error al comprobar la sesión:', error);
        if (active) setAuthError('No se pudo comprobar la sesión. Revisa que el servidor esté disponible.');
      })
      .finally(() => {
        if (active) setIsCheckingSession(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isOnline || pendingOfflineQuotes.length === 0 || isSyncingOfflineQuotesRef.current) return undefined;

    let active = true;
    const validateOfflineQuotes = async () => {
      isSyncingOfflineQuotesRef.current = true;
      setIsSyncingOfflineQuotes(true);
      try {
        let currentAccount = account;
        if (!currentAccount) {
          const sessionResponse = await fetch('/api/auth/me');
          if (sessionResponse.status === 401) {
            notify('Conexión recuperada. Inicia sesión para validar los borradores guardados sin conexión.');
            return;
          }
          const sessionData = await readApiResponse(sessionResponse, 'No se pudo validar la sesión.');
          currentAccount = sessionData.user;
        }

        let remainingQuotes = [...pendingOfflineQuotes];
        for (const pendingQuote of pendingOfflineQuotes) {
          if (!active) return;
          const quoteId = pendingQuote.id;
          if (pendingQuote.userId && pendingQuote.userId !== String(currentAccount.id)) {
            notify('Inicia sesión con la misma cuenta que usabas al guardar estos borradores.');
            return;
          }
          const response = await fetch('/api/credits/consume', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ quoteId })
          });
          if (response.status === 401) {
            if (active) {
              if (remainingQuotes.length !== pendingOfflineQuotes.length) {
                savePendingOfflineQuotes(remainingQuotes);
              }
              setAccount(null);
            }
            notify('Inicia sesión para validar los créditos de tus borradores pendientes.');
            return;
          }
          if (response.status === 402) {
            notify('Tus borradores siguen guardados en este dispositivo, pero necesitas créditos para validarlos.');
            break;
          }

          const result = await readApiResponse(response, 'No se pudo validar el crédito del borrador.');

          remainingQuotes = remainingQuotes.filter((entry) => entry.id !== quoteId);
          if (active) {
            currentAccount = { ...currentAccount, plan: result.plan, credits: Number(result.credits) };
          }
        }

        if (active) {
          if (remainingQuotes.length !== pendingOfflineQuotes.length) {
            savePendingOfflineQuotes(remainingQuotes);
          }
          if (currentAccount !== account) applyAccountSnapshot(currentAccount);
          if (remainingQuotes.length === 0) {
            notify('Créditos validados. Tus cotizaciones siguen guardadas en este dispositivo.');
          }
        }
      } catch (error) {
        console.error('No se pudieron validar los borradores sin conexión:', error);
        if (active) notify('No se pudieron validar los borradores. Permanecen guardados en este dispositivo.');
      } finally {
        isSyncingOfflineQuotesRef.current = false;
        if (active) setIsSyncingOfflineQuotes(false);
      }
    };

    validateOfflineQuotes();
    return () => {
      active = false;
    };
  }, [account, isOnline, pendingOfflineQuotes]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const purchaseId = params.get('purchase_id');
    if (params.get('mp_payment') !== 'return' || !purchaseId) return undefined;

    let active = true;
    window.history.replaceState({}, '', `${window.location.pathname}${window.location.hash}`);

    const checkPurchase = async () => {
      for (let attempt = 0; attempt < 5; attempt += 1) {
        if (!active) return;
        const response = await fetch(`/api/purchases/${encodeURIComponent(purchaseId)}`);
        const data = await readApiResponse(response, 'No se pudo consultar el pago.');
        if (!active) return;

        if (data.purchase.fulfilled) {
          if (active) {
            applyAccountSnapshot(data.user);
            notify('Pago confirmado. Tu cuenta ya fue actualizada.');
          }
          return;
        }

        if (['rejected', 'cancelled', 'refunded'].includes(data.purchase.status)) {
          if (active) notify('El pago no fue aprobado. Puedes intentarlo de nuevo desde Planes.');
          return;
        }

        if (attempt < 4) await new Promise((resolve) => setTimeout(resolve, 2000));
      }

      if (active) notify('El pago sigue pendiente de confirmación. Tu cuenta se actualizará al recibir la confirmación.');
    };

    checkPurchase().catch((error) => {
      console.error('Error al verificar el pago:', error);
      if (active) notify(error.message);
    });

    return () => {
      active = false;
    };
  }, []);

  const handleAuthSubmit = async (event) => {
    event.preventDefault();
    if (!isOnline) {
      setAuthError('El inicio de sesión requiere conexión. Tus cotizaciones locales siguen disponibles.');
      return;
    }
    setIsAuthenticating(true);
    setAuthError('');

    try {
      const response = await fetch(`/api/auth/${authMode === 'register' ? 'register' : 'login'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: authEmail,
          password: authPassword,
          ...(authMode === 'register'
            ? { acceptedTermsVersion: LEGAL_TERMS_VERSION, confirmedAdult: legalAccepted }
            : {})
        })
      });
      const data = await readApiResponse(response, 'No se pudo validar la cuenta.');
      applyAccountSnapshot(data.user);
      setAuthPassword('');
      setCheckoutError('');
      setReviewSaveError('');
      const shouldResumeReview = resumeReviewAfterAuth;
      setResumeReviewAfterAuth(false);
      if (showAuthModal) {
        setShowAuthModal(false);
        setLegalAccepted(false);
        const workingOnQuote = viewMode !== 'list' && quoteHasMeaningfulContent(activeQuote);
        if (workingOnQuote) {
          if (shouldResumeReview) setReviewOpen(true);
          notify(authMode === 'register'
            ? 'Cuenta creada con 3 créditos gratis. Ya puedes guardar y emitir tu cotización.'
            : 'Sesión iniciada. Ya puedes guardar y emitir tu cotización actual.');
        } else if (data.user.plan === 'vitalicia' || Number(data.user.credits) > 0) {
          openNewQuoteEditor();
          if (authMode === 'register') {
            notify('¡Bienvenido! Recibiste 3 créditos gratis para emitir tus primeras cotizaciones.', 'success');
          }
        } else {
          setActiveTab('plans');
          notify('Sesión iniciada. Activa tus créditos o licencia vitalicia para emitir cotizaciones.');
        }
      }
    } catch (error) {
      console.error('Error de autenticación:', error);
      setAuthError(error.message || 'No se pudo conectar con el servidor.');
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleMercadoPagoPayment = async () => {
    if (!selectedPlanToBuy) return;
    if (!isOnline) {
      setCheckoutError('Los pagos requieren conexión a internet. Tu información local no se verá afectada.');
      return;
    }
    if (!account) {
      setCheckoutError('Inicia sesión o crea una cuenta para continuar con el pago.');
      return;
    }

    setIsCheckingOut(true);
    setCheckoutError('');
    try {
      const response = await fetch('/api/payments/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: selectedPlanToBuy.type === 'vitalicia' ? 'lifetime_pro' : 'credits_50',
          acceptedTermsVersion: LEGAL_TERMS_VERSION,
          confirmedAdult: legalAccepted
        })
      });
      if (response.status === 401) {
        setAccount(null);
        setUserPlan('gratis');
        setCreditsRemaining(0);
      }
      const data = await readApiResponse(response, 'No se pudo crear el pago.');
      if (!data.checkoutUrl) throw new Error('El servidor no devolvió el enlace de pago.');
      window.location.assign(data.checkoutUrl);
    } catch (error) {
      console.error('Error al conectar con la API de cobro:', error);
      setCheckoutError(error.message || 'No se pudo comunicar con el servidor de pago.');
      setIsCheckingOut(false);
    }
  };

  const handleSaveActiveQuote = async ({ silent = false } = {}) => {
    if (!canUseQuote()) return false;
    setReviewSaveError('');
    if (!account && isOnline) {
      setResumeReviewAfterAuth(reviewOpen);
      setReviewOpen(false);
      setAuthMode('register');
      setAuthError('');
      setAuthPassword('');
      setLegalAccepted(false);
      setShowAuthModal(true);
      notify('Crea tu cuenta gratis (incluye 3 créditos) o inicia sesión para guardar este folio.');
      return false;
    }
    try {
      const basePrepared = prepareNewCommercialData(activeQuote, company, visibleQuotes);
      const preparedQuote = {
        ...basePrepared,
        ownerAccountId: account?.id ? String(account.id) : 'guest',
        signatureIssuer: basePrepared.signatureIssuer || company.signatureIssuer || ''
      };
      if (preparedQuote !== activeQuote) setActiveQuote(preparedQuote);

      const existingIdx = quotes.findIndex(q => q.id === preparedQuote.id);
      let updated = [];
      if (existingIdx !== -1) {
        updated = [...quotes];
        updated[existingIdx] = preparedQuote;
      } else if (!isOnline) {
        updated = [preparedQuote, ...quotes];
        const pendingQuote = {
          id: preparedQuote.id,
          userId: account?.id ? String(account.id) : localStorage.getItem('cotiq_account_id')
        };
        savePendingOfflineQuotes([
          ...pendingOfflineQuotes.filter((entry) => entry.id !== preparedQuote.id),
          pendingQuote
        ]);
      } else {
        try {
          const response = await fetch('/api/credits/consume', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ quoteId: preparedQuote.id })
          });
          if (response.status === 401) {
            setAccount(null);
            setUserPlan('gratis');
            setCreditsRemaining(0);
          }
          const result = await readApiResponse(response, 'No se pudo guardar la cotización.');
          setUserPlan(result.plan);
          setCreditsRemaining(Number(result.credits));
          setAccount((current) => current
            ? { ...current, plan: result.plan, credits: Number(result.credits) }
            : current);
        } catch (error) {
          const creditMsg = error.message || 'Necesitas créditos o licencia activa para guardar este folio.';
          setReviewSaveError(creditMsg);
          notify(creditMsg, 'error');
          if (!reviewOpen) setActiveTab('plans');
          return false;
        }
        updated = [preparedQuote, ...quotes];
      }
      if (!saveQuotesList(updated)) return false;
      setReviewOpen(false);
      if (!silent) {
        notify(existingIdx === -1 && !isOnline
          ? `Borrador ${documentFolio(preparedQuote) || preparedQuote.id} guardado sin conexión.`
          : `Documento ${documentFolio(preparedQuote) || preparedQuote.id} guardado con éxito`, 'success');
      }
      return true;
    } catch {
      const fallbackError = 'No se pudo guardar el documento en este navegador. Mantén esta ventana abierta y vuelve a intentar.';
      setReviewSaveError(fallbackError);
      notify(fallbackError, 'error');
      return false;
    }
  };

  // Permite abrir el editor de inmediato sin muro previo; la cuenta/créditos se validan al guardar o emitir PDF
  const handleCreateNewQuote = () => {
    openNewQuoteEditor();
  };

  const handleLogout = async () => {
    if (!isOnline) {
      notify('Conéctate a internet para cerrar sesión de forma segura.');
      return;
    }

    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' });
      if (!response.ok && response.status !== 401) {
        await readApiResponse(response, 'No se pudo cerrar la sesión.');
      }
      setAccount(null);
      setUserPlan('gratis');
      setCreditsRemaining(0);
      setReviewSaveError('');
      localStorage.removeItem('cotiq_account_id');
      localStorage.removeItem('cotiq_active_draft');
      localStorage.removeItem('cotiq_active_view');
      localStorage.removeItem('cotiq_company_guest');
      localStorage.removeItem('cotiq_company');
      localStorage.removeItem('pf_company');
      const nonGuestQuotes = (quotes || []).filter((q) => !q?.ownerAccountId || q.ownerAccountId !== 'guest');
      setQuotes(nonGuestQuotes);
      localStorage.setItem('cotiq_quotes', JSON.stringify(nonGuestQuotes));
      const nonGuestClients = (clients || []).filter((c) => !c?.ownerAccountId || c.ownerAccountId !== 'guest');
      setClients(nonGuestClients);
      localStorage.setItem('cotiq_clients', JSON.stringify(nonGuestClients));
      const nonGuestCatalog = (catalog || []).filter((cat) => !cat?.ownerAccountId || cat.ownerAccountId !== 'guest');
      setCatalog(nonGuestCatalog);
      localStorage.setItem('cotiq_catalog', JSON.stringify(nonGuestCatalog));
      const cleanCompany = { ...EMPTY_COMPANY };
      setCompany(cleanCompany);
      setCompanySaveState('idle');
      setActiveQuote(buildEmptyQuote(cleanCompany.signatureIssuer));
      setActiveTab('dashboard');
      setViewMode('list');
      notify('Sesión cerrada.');
    } catch (error) {
      console.error('No se pudo cerrar la sesión:', error);
      notify(error.message || 'No se pudo cerrar la sesión. Inténtalo de nuevo.');
    }
  };

  const handleProcessSmartPrompt = async () => {
    if (isProcessingPrompt) return;
    if (!smartPromptText.trim()) { setVoiceFeedback('Escribe o dicta una instrucción para continuar.'); return; }
    const command = parseWaterproofCommand(smartPromptText, configuredTemplates(scopedCatalog));
    if (command) {
      if (command.error) { setVoiceFeedback(command.error); notify(command.error); return; }
      setWaterproofVoiceRequest({ ...command, quoteId: activeQuote.id, requestId: crypto.randomUUID() });
      if (isListening) toggleVoice();
      setEditorTool(null);
      setSmartPromptText('');
      notify('Revisa la interpretación antes de usarla en la cotización.');
      return;
    }
    if (activeQuote.waterproof || activeQuote.residentialDraft) { setVoiceFeedback('Usa el servicio configurado. Por ejemplo: Cotiza 60 metros cuadrados de impermeabilización acrílica.'); return; }

    if (!account) {
      if (isListening) toggleVoice();
      setEditorTool(null);
      setAuthMode('login');
      setAuthError('');
      setAuthPassword('');
      setLegalAccepted(false);
      setShowAuthModal(true);
      notify('Inicia sesión para usar las funciones de Inteligencia Artificial.');
      return;
    }

    const activeModelObj = AI_MODELS.find(m => m.id === selectedAiModel);
    setVoiceFeedback('Procesando con el servicio externo…');
    setIsProcessingPrompt(true);
    
    notify(`Procesando con ${activeModelObj?.name || 'IA'}...`);

    const systemPrompt = `Eres un asistente experto para contratistas y técnicos en México que elaboran cotizaciones.
Analiza el siguiente texto (procedente de dictado por voz o escrito por el usuario) y extrae de forma estructurada TODA la información que contenga para la cotización.

Responde ÚNICAMENTE con un objeto JSON válido (sin comentarios, sin texto adicional y sin bloques de código markdown como \`\`\`json):
{
  "cliente": {
    "nombre": "Nombre del cliente o razón social",
    "contacto": "Persona de contacto o atención si se menciona",
    "telefono": "Teléfono si se menciona",
    "correo": "Correo electrónico si se menciona",
    "rfc": "RFC si se menciona",
    "direccion": "Dirección o ubicación del proyecto/obra"
  },
  "alcance": "Alcance de los trabajos o descripción general",
  "plazoEjecucion": "Plazo de ejecución o entrega (ej. 5 días hábiles)",
  "esquemaPagos": "Esquema o condiciones de pago (ej. 50% anticipo, 50% contra entrega)",
  "anticipo": 50,
  "garantia": "Garantía si se menciona",
  "exclusiones": "Exclusiones o lo que no incluye si se menciona",
  "vigencia": "15",
  "incluirIVA": true,
  "items": [
    {
      "cantidad": 2,
      "unidad": "Servicio",
      "concepto": "Instalación de Minisplit",
      "precio": 3200
    }
  ]
}

Reglas:
1. Extrae: 1) Datos del cliente, 2) Alcance, plazo, esquema de pagos, anticipo y exclusiones, 3) Partidas y precios unitarios.
2. Si el usuario no menciona algún dato (como RFC o correo), omítelo o déjalo vacío. No inventes información.
3. Si el usuario solo menciona partidas, extrae las partidas en "items".
4. En cada partida de "items": "cantidad" debe ser número, "unidad" (ej. Servicio, Pieza, Metro, m2, Lote, Hora), "concepto" el nombre del trabajo o material, y "precio" el precio unitario numérico en pesos sin símbolos.

Texto del usuario: "${smartPromptText}"`;

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          modelId: selectedAiModel,
          prompt: systemPrompt
        })
      });

      if (response.status === 401) {
        if (isListening) toggleVoice();
        setEditorTool(null);
        setAccount(null);
        setShowAuthModal(true);
        notify('Tu sesión expiró. Inicia sesión para continuar.');
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error al procesar la solicitud con el servidor.');
      }

      const { fields, items: parsedItems } = parseSmartQuoteDraft(data.text);
      const newItems = (parsedItems || []).map((item, idx) => ({
        id: Date.now() + idx,
        ...item
      }));

      const hasFields = fields && Object.keys(fields).length > 0;
      const hasItems = newItems.length > 0;

      if (hasFields || hasItems) {
        setActiveQuote(prev => {
          const currentItems = prev.items || [];
          const hasExistingNonEmptyItems = currentItems.some(i => (i.description || '').trim() !== '' || Number(i.unitPrice || 0) > 0);
          const updatedItems = hasItems
            ? (hasExistingNonEmptyItems ? [...currentItems.filter(i => (i.description || '').trim() !== ''), ...newItems] : newItems)
            : currentItems;

          return {
            ...prev,
            ...fields,
            items: updatedItems
          };
        });

        if (fields.clientName) {
          setClients(prevClients => {
            const exists = (prevClients || []).some(c =>
              (c.name || '').toLowerCase() === fields.clientName.toLowerCase() &&
              (!activeAccountId ? c?.ownerAccountId === 'guest' : (!c?.ownerAccountId || c.ownerAccountId === activeAccountId))
            );
            if (!exists) {
              const createdClient = {
                id: Date.now(),
                ownerAccountId: activeAccountId || 'guest',
                name: fields.clientName,
                contact: fields.clientContact || '',
                phone: fields.clientPhone || '',
                email: fields.clientEmail || '',
                rfc: fields.clientRfc || '',
                location: fields.projectLocation || ''
              };
              const updatedClients = [createdClient, ...(prevClients || [])];
              localStorage.setItem('cotiq_clients', JSON.stringify(updatedClients));
              return updatedClients;
            }
            return prevClients;
          });
        }

        setSmartPromptText('');
        const summary = [];
        if (fields.clientName) summary.push(`Cliente: ${fields.clientName}`);
        if (hasItems) summary.push(`${newItems.length} partida(s)`);
        if (fields.executionDays) summary.push(`Plazo: ${fields.executionDays}`);
        if (fields.paymentMilestones) summary.push(`Pagos: ${fields.paymentMilestones}`);
        notify(`Cotización actualizada: ${summary.length > 0 ? summary.join(' · ') : 'Datos cargados con IA'}`);
        if (isListening) toggleVoice();
        setEditorTool(null);
      } else {
        setVoiceFeedback('El servicio no devolvió información utilizable. Revisa la instrucción.');
      }
    } catch (error) {
      console.error('Error al procesar prompt inteligente:', error);
      setVoiceFeedback(error.message || 'No se pudo conectar. Puedes continuar cotizando manualmente.');
      notify(error.message || 'Error al conectar con la Inteligencia Artificial.');
    } finally {
      setIsProcessingPrompt(false);
    }
  };

  const handlePhotoUpload = async (event) => {
    const files=Array.from(event.target.files || []);
    if(!files.length)return;
    const quoteId=activeQuote.id;
    notify('Preparando fotografías…','loading');
    const results=await Promise.allSettled(files.map(prepareQuotePhoto));
    if(displayedQuoteId.current!==quoteId){notify('Cambiaste de cotización durante la carga. Vuelve a elegir las fotos en el documento correcto.','error');return;}
    const images=results
      .filter(result=>result.status==='fulfilled')
      .map(result=>syncPhotoDiagnosisMetadata(result.value));
    if(images.length)setActiveQuote(current=>current.id===quoteId?{...current,photos:[...(current.photos || []),...images]}:current);
    const failed=results.length-images.length;
    notify(failed?`Se adjuntaron ${images.length} imágenes; ${failed} no se pudieron leer. Prueba con JPEG o PNG.`:'Foto(s) adjuntadas: elige el diagnóstico técnico abajo',failed?'error':'success');
  };

  const handleDuplicateQuote = (quoteToDuplicate) => {
    const cloned = {
      ...structuredClone(quoteToDuplicate),
      id: createQuoteId(),
      ownerAccountId: account?.id ? String(account.id) : 'guest',
      folio: nextDocumentFolio(visibleQuotes),
      date: new Date().toLocaleDateString('es-MX', { year: 'numeric', month: 'short', day: 'numeric' }),
      status: 'Borrador'
    };
    const updated = [cloned, ...quotes];
    if (!isOnline) {
      const pendingQuote = {
        id: cloned.id,
        userId: account?.id ? String(account.id) : localStorage.getItem('cotiq_account_id')
      };
      savePendingOfflineQuotes([...pendingOfflineQuotes, pendingQuote]);
    }
    if (!saveQuotesList(updated)) return;
    setWaterproofVoiceRequest(null);
    setWaterproofPending(false);
    setReviewSaveError('');
    setActiveQuote(cloned);
    setViewMode('editor');
    notify(`Cotización duplicada como ${documentFolio(cloned) || cloned.id}`);
  };

  const handleDeleteQuote = (quoteId) => {
    if (window.confirm('¿Deseas eliminar permanentemente esta cotización?')) {
      const updated = quotes.filter((q) => q.id !== quoteId);
      if (!saveQuotesList(updated)) return;
      if (pendingOfflineQuotes.some(p => p.id === quoteId)) {
        savePendingOfflineQuotes(pendingOfflineQuotes.filter(p => p.id !== quoteId));
      }
      if (activeQuote.id === quoteId) {
        localStorage.removeItem('cotiq_active_draft');
        localStorage.removeItem('cotiq_active_view');
      }
      notify('Cotización eliminada');
    }
  };

  const handleConvertType = () => {
    const nextType = activeQuote.type === 'Cotización' ? 'Recibo de Anticipo' : 'Cotización';
    const nextStatus = nextType === 'Recibo de Anticipo' ? 'Aprobado' : activeQuote.status;
    setActiveQuote({ ...activeQuote, type: nextType, status: nextStatus });
    notify(`Convertido a ${nextType}`);
  };

  const handleSelectClient = (c) => {
    setActiveQuote(current=>({
      ...current,
      clientName: c?.name || '',
      clientContact: c?.contact || '',
      clientPhone: c?.phone || '',
      clientEmail: c?.email || '',
      clientRfc: c?.rfc || '',
      projectLocation: c?.location || ''
    }));
    notify(`Cliente ${c?.name || 'Cargado'} seleccionado`);
  };

  const handleSaveQuoteClient = quote => {
    const saved = saveQuoteClient(localStorage, quote);
    const taggedClients = (saved.clients || []).map((c) =>
      c.ownerAccountId ? c : { ...c, ownerAccountId: activeAccountId || 'guest' }
    );
    localStorage.setItem('cotiq_clients', JSON.stringify(taggedClients));
    setClients(taggedClients);
    return saved.client;
  };

  const handleSelectCatalogItem = (item) => {
    if (item.waterproofTemplate) {
      setWaterproofVoiceRequest({ templateId: item.waterproofTemplate.id, area: String(activeQuote.waterproof?.area || ''), quoteId: activeQuote.id, requestId: crypto.randomUUID() });
      setEditorTool(null);
      notify('Servicio seleccionado. Revisa la superficie en el panel de impermeabilización.');
      return;
    }
    setActiveQuote({
      ...activeQuote,
      items: [
        ...(activeQuote.items || []).filter(i => (i.description || '').trim() !== ''),
        { id: Date.now(), quantity: 1, unit: item?.unit || 'Servicio', description: item?.concept || '', unitPrice: item?.price ?? '' }
      ]
    });
    notify(`Agregado: ${item?.concept || 'Servicio'}`);
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        saveCompanyData({ ...company, logo: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const openSignatureModal = (target) => {
    if (target === 'client' && !canAcceptDocument(activeQuote, visibleQuotes)) {
      notify('Guarda primero la versión completa que revisará el cliente. La aceptación se vincula a ese documento.', 'error');
      return;
    }
    setReviewOpen(false);
    setSignatureTarget(target);
    setShowSignatureModal(true);
  };

  const confirmSignature = async (signature, consent) => {
    const original = activeQuote;
    if (signatureTarget === 'issuer') {
      saveCompanyData({ ...company, signatureIssuer: signature });
      setActiveQuote(current => current.id === original.id ? {...current, signatureIssuer:signature} : current);
      setShowSignatureModal(false);
      notify('Firma del emisor guardada en tu perfil y aplicada al documento.', 'success');
      return;
    }
    const stored = JSON.parse(localStorage.getItem('cotiq_quotes') || '[]');
    if (!Array.isArray(stored) || !canAcceptDocument(original, stored)) throw new Error('Guarda la versión actual antes de solicitar la aceptación.');
    const evidence = await recordAcceptance(original, signature, consent);
    if (displayedQuoteId.current !== original.id || acceptanceContent(displayedQuote.current)!==acceptanceContent(original)) throw new Error('El documento cambió. Vuelve a revisarlo antes de aceptar.');
    const fresh = JSON.parse(localStorage.getItem('cotiq_quotes') || '[]');
    if (!Array.isArray(fresh) || !canAcceptDocument(original, fresh)) throw new Error('El documento guardado cambió durante la firma. Revisa la versión actual.');
    const accepted = applyAcceptance(original,signature,evidence);
    if (!saveQuotesList(fresh.map(saved=>saved.id===original.id ? accepted : saved))) throw new Error('No se pudo guardar la aceptación. La firma sigue aquí para reintentar.');
    setActiveQuote(accepted);
    setShowSignatureModal(false);
    notify('Aceptación guardada en este navegador, vinculada al documento revisado.', 'success');
  };

  const toggleVoice = () => {
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Speech) {
      alert("Navegador no compatible con dictado por voz. Usa Google Chrome.");
      return;
    }

    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
      return;
    }

    const rec = new Speech();
    recognitionRef.current = rec;
    rec.lang = 'es-MX';
    rec.continuous = true;
    rec.interimResults = false;

    rec.onstart = () => setIsListening(true);
    rec.onresult = (e) => {
      let text = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const result = e.results[i];
        if (result.isFinal || result[0]?.transcript) {
          text += result[0].transcript;
        }
      }
      if (text.trim()) {
        setSmartPromptText(prev => prev ? `${prev.trim()} ${text.trim()}` : text.trim());
      }
    };
    rec.onerror = (e) => {
      console.error("Error en dictado:", e.error);
      setIsListening(false);
    };
    rec.onend = () => setIsListening(false);
    
    try {
      rec.start();
    } catch (err) {
      console.error(err);
      setIsListening(false);
    }
  };

  const canUseQuote = () => {
    const issue = waterproofPending ? 'Completa el servicio, la superficie y las cantidades indicadas antes de revisar o guardar.' : waterproofIssue(activeQuote) || quoteTotals(activeQuote).invalid;
    if (issue) { notify(issue); return false; }
    return true;
  };

  const handleSaveTemplate = (template, previous) => {
    const saved = saveWaterproofTemplate(localStorage, catalog, template, previous);
    const taggedCatalog = (saved.catalog || []).map((item) =>
      item.ownerAccountId ? item : { ...item, ownerAccountId: activeAccountId || 'guest' }
    );
    localStorage.setItem('cotiq_catalog', JSON.stringify(taggedCatalog));
    setCatalog(taggedCatalog);
    notify('Plantilla confirmada. Los documentos anteriores conservan sus tarifas.');
    return saved.record;
  };

  // Autoguarda el documento si hay sesión iniciada antes de emitir PDF o WhatsApp; sin sesión permite probar PDF borrador sin bloquear
  const syncQuoteBeforeEmit = async () => {
    if (!account && isOnline) {
      return visibleQuotes;
    }
    const savedMatch = quotes.find(q => q.id === activeQuote.id);
    const hasUnsavedChanges = !savedMatch || JSON.stringify(savedMatch) !== JSON.stringify(activeQuote);
    if (hasUnsavedChanges) {
      const ok = await handleSaveActiveQuote({ silent: true });
      if (!ok) return null;
    }
    const latestQuotes = JSON.parse(localStorage.getItem('cotiq_quotes') || '[]');
    return Array.isArray(latestQuotes) ? latestQuotes : visibleQuotes;
  };

  const handleDownloadPDF = async () => {
    if (!canUseQuote() || isExportingPdf) return;
    const element = document.getElementById('pdf-content');
    if (!element) return;
    
    setIsExportingPdf(true);
    try {
      const latestQuotes = await syncQuoteBeforeEmit();
      if (!latestQuotes) return;
      const readiness=documentReadiness(activeQuote,company,latestQuotes);
      if (readiness.duplicateFolio) { notify('Ese folio ya está en uso. Cámbialo antes de exportar.'); return; }
      const filename=`${readiness.ready?'':'BORRADOR_'}${readiness.folio || 'Cotizacion'}.pdf`.replace(/[/\\]/g,'-');
      await downloadCommercialPdf(activeQuote,company,latestQuotes,filename,activeQuote.includePaymentQr?qrUrl:null);
      notify(readiness.ready?'PDF oficial guardado y listo.':'PDF de borrador generado; inicia sesión y guarda el documento para emitir el definitivo.','success');
    }
    catch(error) { notify(['COTIQ_PDF_IMAGE','COTIQ_PDF_QR'].includes(error?.code)?error.message:'No se pudo generar el PDF. El documento sigue abierto; vuelve a intentar.','error'); }
    finally { setIsExportingPdf(false); }
  };

  // Cálculos Financieros
  const totals = quoteTotals(activeQuote);
  const { grossSubtotal, discountVal, netSubtotal, ivaVal, totalVal, advanceVal, taxPercent } = totals;

  // Calculadora Privada de Margen
  const totalDirectCost = (Number(costMaterials) || 0) + (Number(costLabor) || 0);
  const netProfit = netSubtotal - totalDirectCost;
  const marginPercent = netSubtotal > 0 ? ((netProfit / netSubtotal) * 100).toFixed(1) : '0';

  const totalCotizadoSum = visibleQuotes.reduce((acc, q) => acc + quoteTotals(q).totalVal, 0);

  const totalAprobadoSum = visibleQuotes.filter(q => documentWorkflowStatus(q) === 'Aprobado').reduce((acc, q) => acc + quoteTotals(q).totalVal, 0);
  const draftQuotesCount = visibleQuotes.filter(q => documentWorkflowStatus(q) === 'Borrador').length;
  const sentQuotesCount = visibleQuotes.filter(q => documentWorkflowStatus(q) === 'Enviado').length;
  const approvedQuotesCount = visibleQuotes.filter(q => documentWorkflowStatus(q) === 'Aprobado').length;
  const pendingActionQuotes = visibleQuotes.filter((q) => ['Borrador', 'Enviado'].includes(documentWorkflowStatus(q)));
  const approvalRatePercent = visibleQuotes.length > 0 ? Math.round((approvedQuotesCount / visibleQuotes.length) * 100) : 0;

  const normalizedGlobalSearch = globalSearch.trim().toLowerCase();
  const quoteMatchesGlobalSearch = (q) => {
    if (!normalizedGlobalSearch) return true;
    const folio = documentFolio(q) || 'borrador sin folio';
    return [folio, q?.clientName, q?.type, q?.projectLocation, q?.date].some(value =>
      String(value || '').toLowerCase().includes(normalizedGlobalSearch)
    );
  };
  const recentDashboardQuotes = visibleQuotes.filter(quoteMatchesGlobalSearch).slice(0, 8);
  const recentPdfQuotes = visibleQuotes
    .filter((q) => !(waterproofIssue(q) || quoteTotals(q).invalid))
    .slice(0, 4);

  const effectiveClientSearch = (clientSearch || globalSearch || '').trim().toLowerCase();
  const filteredClients = visibleClients.filter(c =>
    [c?.name, c?.contact, c?.phone, c?.email].some(value =>
      String(value || '').toLowerCase().includes(effectiveClientSearch)
    )
  );
  const effectiveCatalogSearch = (catalogSearch || globalSearch || '').trim().toLowerCase();
  const visibleCatalog = scopedCatalog
    .filter(cat =>
      `${cat?.concept || ''} ${cat?.category || suggestCatalogCategory(cat?.concept || '')}`
        .toLowerCase()
        .includes(effectiveCatalogSearch)
    )
    .filter(cat =>
      catalogCategoryFilter === 'Todas' ||
      (cat?.category || suggestCatalogCategory(cat?.concept || '')) === catalogCategoryFilter
    );

  const handleWhatsAppForQuote = async (targetQuote = activeQuote) => {
    if (!targetQuote) return;
    if (targetQuote.id === activeQuote.id) {
      if (!canUseQuote()) return;
    } else {
      const issue = waterproofIssue(targetQuote) || quoteTotals(targetQuote).invalid;
      if (issue) {
        notify(issue);
        return;
      }
    }
    const safeQuotes = targetQuote.id === activeQuote.id ? await syncQuoteBeforeEmit() : visibleQuotes;
    if (!safeQuotes) return;

    const targetTotals = quoteTotals(targetQuote);
    const readiness = documentReadiness(targetQuote, company, safeQuotes);
    const folioLabel = readiness.folio || 'SIN FOLIO';
    const docType = targetQuote.type || 'Cotización';
    const filename = `${readiness.ready ? '' : 'BORRADOR_'}${readiness.folio || 'Cotizacion'}.pdf`.replace(/[/\\]/g, '-');
    const targetIssuer = documentIssuer(targetQuote, company);
    const targetQrUrl = targetIssuer.clabe && isOnline
      ? `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=CLABE:${encodeURIComponent(targetIssuer.clabe)}`
      : null;

    const text =
      `Estimado(a) *${targetQuote.clientName || 'Cliente'}*,\n\n` +
      `Le compartimos en formato PDF su *${docType}* (*${folioLabel}*) emitida por *${readiness.issuer.name || 'nuestro equipo'}* por un total de *$${targetTotals.totalVal.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN*` +
      `${targetTotals.taxPercent > 0 ? ' (IVA incluido)' : ''}.\n\n` +
      `En el documento adjunto encontrará el desglose técnico completo, alcances, garantía y condiciones comerciales. Quedamos a sus órdenes para cualquier duda.`;

    try {
      const pdfBlob = await downloadCommercialPdf(
        targetQuote,
        company,
        safeQuotes,
        filename,
        targetQuote.includePaymentQr ? targetQrUrl : null,
        { returnBlob: true }
      );

      const pdfFile = new File([pdfBlob], filename, { type: 'application/pdf' });

      if (navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
        await navigator.share({
          title: `${docType} ${folioLabel}`,
          text,
          files: [pdfFile]
        });
        return;
      }

      const blobUrl = URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);

      notify(`PDF "${filename}" descargado. Arrástralo al chat de WhatsApp que se acaba de abrir.`, 'success');
    } catch (err) {
      if (err?.name === 'AbortError') return;
      notify('No se pudo adjuntar el PDF automáticamente. Se abrirá WhatsApp con el mensaje ejecutivo.', 'error');
    }

    const cleanPhone = (targetQuote.clientPhone || '').replace(/\D/g, '');
    const encoded = encodeURIComponent(text);
    const url = cleanPhone
      ? `https://api.whatsapp.com/send?phone=52${cleanPhone}&text=${encoded}`
      : `https://api.whatsapp.com/send?text=${encoded}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleWhatsApp = () => handleWhatsAppForQuote(activeQuote);

  const paymentIssuer=documentIssuer(activeQuote,company);
  const qrUrl = paymentIssuer.clabe && isOnline ? `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=CLABE:${encodeURIComponent(paymentIssuer.clabe)}` : null;

  return (
    <div data-section={activeTab} data-view={viewMode} className="cotiq-product cotiq-light cq-directed min-h-screen flex flex-col bg-slate-950 text-slate-100 font-sans antialiased selection:bg-slate-800 pb-12">
      <a className="cq-skip-link" href="#cotiq-main">Ir al contenido</a>
      
      {toast && (
        <div role={toastTone==='error'?'alert':'status'} aria-live={toastTone==='error'?'assertive':'polite'} className={`cotiq-toast cotiq-toast-${toastTone} fixed bottom-5 right-5 z-50 bg-slate-100 text-slate-950 text-xs px-4 py-2.5 rounded-xl flex items-center gap-2 shadow-xl`}>
          {toastTone==='error'?<AlertTriangle className="w-4 h-4 shrink-0" />:toastTone==='success'?<Check className="w-4 h-4 shrink-0" />:<Info className="w-4 h-4 shrink-0" />}{toast}
        </div>
      )}

      {(!isOnline || pendingOfflineQuotes.length > 0) && (
        <div
          role="status"
          aria-live="polite"
          className={`print:hidden px-4 py-2 text-xs font-medium flex items-center justify-center gap-2 ${
            isOnline
              ? 'bg-amber-950 text-amber-200 border-b border-amber-800'
              : 'bg-slate-800 text-slate-100 border-b border-slate-700'
          }`}
        >
          {isOnline ? <Wifi className="w-4 h-4 shrink-0" /> : <WifiOff className="w-4 h-4 shrink-0" />}
          <span>
            {isOnline
              ? isSyncingOfflineQuotes
                ? `Validando créditos de ${pendingOfflineQuotes.length} borrador(es) guardado(s) sin conexión.`
                : `${pendingOfflineQuotes.length} borrador(es) guardado(s) localmente esperan validación de crédito.`
              : 'Sin conexión: puedes crear y guardar borradores. Inicio de sesión y pagos requieren internet.'}
          </span>
        </div>
      )}

      {/* Shell global: Sidebar izquierdo + Barra superior + Contenido */}
      <div className={`cq-shell-layout flex-1 flex ${!(activeTab === 'quotes' && viewMode !== 'list') && sidebarOpen ? 'has-desktop-sidebar' : ''}`}>
        {!(activeTab === 'quotes' && viewMode !== 'list') && sidebarOpen && (
        <aside className="cotiq-sidebar cq-sidebar print:hidden" aria-label="Navegación principal">
          <div className="cq-sidebar-brand">
            {company.logo ? (
              <img src={company.logo} alt="Logo" className="w-9 h-9 rounded-xl object-cover shrink-0" />
            ) : (
              <div className="cotiq-brand-mark w-9 h-9 rounded-xl flex items-center justify-center shrink-0" aria-hidden="true">
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
                  <path d="M7 3.5h6.5L18 8v11a1.5 1.5 0 0 1-1.5 1.5h-9.5A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5Z" fill="#ffffff" fillOpacity="0.16" stroke="#ffffff" strokeWidth="1.75" strokeLinejoin="round"/>
                  <path d="M13.5 3.5V8H18" stroke="#ffffff" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M8.75 13.75 11 16l4.5-4.5" stroke="#34d399" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base tracking-tight text-[#173c2b]">Cotia</span>
              </div>
              <span className="cotiq-credit-badge inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold tabular-nums mt-0.5">
                <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                {userPlan === 'vitalicia' ? 'VITALICIA PRO' : account ? `CRÉDITOS: ${creditsRemaining}` : 'MODO PRUEBA'}
              </span>
            </div>
          </div>

          <nav aria-label="Secciones principales" className="cotiq-nav">
            <button
              type="button"
              aria-label="Dashboard"
              aria-current={activeTab === 'dashboard' ? 'page' : undefined}
              onClick={() => setActiveTab('dashboard')}
              className={`cotiq-nav-item ${activeTab === 'dashboard' ? 'is-active' : ''}`}
            >
              <LayoutDashboard className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="cq-nav-full">Dashboard</span><span className="cq-nav-short" aria-hidden="true">Inicio</span>
            </button>

            <button
              type="button"
              aria-label="Cotizaciones"
              aria-current={activeTab === 'quotes' ? 'page' : undefined}
              onClick={() => {
                if (activeTab === 'quotes' && viewMode !== 'list') {
                  setViewMode('list');
                } else {
                  setActiveTab('quotes');
                  setViewMode('list');
                }
              }}
              className={`cotiq-nav-item ${activeTab === 'quotes' ? 'is-active' : ''}`}
            >
              <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="cq-nav-full">Cotizaciones</span>
              <span className="cq-nav-short" aria-hidden="true">Cotiza</span>
            </button>

            <button
              type="button"
              aria-current={activeTab === 'clients' ? 'page' : undefined}
              onClick={() => setActiveTab('clients')}
              className={`cotiq-nav-item ${activeTab === 'clients' ? 'is-active' : ''}`}
            >
              <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Clientes</span>
            </button>

            <button
              type="button"
              aria-label="Productos y Servicios"
              aria-current={activeTab === 'catalog' ? 'page' : undefined}
              onClick={() => setActiveTab('catalog')}
              className={`cotiq-nav-item ${activeTab === 'catalog' ? 'is-active' : ''}`}
            >
              <Package className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="cq-nav-full">Productos y Servicios</span>
              <span className="cq-nav-short" aria-hidden="true">Catálogo</span>
            </button>

            <button
              type="button"
              aria-current={activeTab === 'settings' ? 'page' : undefined}
              onClick={() => setActiveTab('settings')}
              className={`cotiq-nav-item ${activeTab === 'settings' ? 'is-active' : ''}`}
            >
              <Settings className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="cq-nav-full">Mi Empresa</span>
              <span className="cq-nav-short" aria-hidden="true">Empresa</span>
            </button>

            <button
              type="button"
              aria-current={activeTab === 'plans' ? 'page' : undefined}
              onClick={() => setActiveTab('plans')}
              className={`cotiq-nav-item cotiq-license-link ${activeTab === 'plans' ? 'is-active' : ''}`}
            >
              <Award className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Licencia</span>
            </button>
          </nav>

          <div className="cq-sidebar-footer">
            {account ? (
              <div className="cq-sidebar-account">
                <span className="truncate text-xs text-[#52665e]" title={account.email}>{account.email}</span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="cq-sidebar-auth-btn"
                  aria-label="Cerrar sesión"
                >
                  <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Cerrar sesión</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setAuthError('');
                  setAuthPassword('');
                  setLegalAccepted(false);
                  setShowAuthModal(true);
                }}
                className="cq-sidebar-auth-btn"
              >
                Iniciar sesión
              </button>
            )}
          </div>
        </aside>
        )}

        <div className="cq-main-column flex-1 min-w-0 flex flex-col">
          <header className="cotiq-topbar cq-topbar print:hidden">
            <div className="cq-topbar-left flex items-center gap-2.5 shrink-0">
              {!(activeTab === 'quotes' && viewMode !== 'list') && (
                <button
                  type="button"
                  onClick={() => setSidebarOpen((prev) => !prev)}
                  className="cq-sidebar-toggle-btn"
                  aria-label={sidebarOpen ? 'Ocultar menú lateral' : 'Mostrar menú lateral'}
                  title={sidebarOpen ? 'Ocultar menú lateral' : 'Mostrar menú lateral'}
                >
                  <PanelLeft className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setActiveTab('dashboard')}
                className={`cq-topbar-brand-btn ${!(activeTab === 'quotes' && viewMode !== 'list') && sidebarOpen ? 'is-hidden-desktop' : ''}`}
                title="Ir al Dashboard"
              >
                <div className="cotiq-brand-mark w-8 h-8 rounded-lg flex items-center justify-center" aria-hidden="true">
                  <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none">
                    <path d="M7 3.5h6.5L18 8v11a1.5 1.5 0 0 1-1.5 1.5h-9.5A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5Z" fill="#ffffff" fillOpacity="0.16" stroke="#ffffff" strokeWidth="1.8" strokeLinejoin="round"/>
                    <path d="M8.75 13.75 11 16l4.5-4.5" stroke="#34d399" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <span className="font-extrabold text-sm text-[#173c2b]">Cotia</span>
              </button>
            </div>

            <div className="cq-topbar-search">
              <Search className="w-4 h-4 text-[#52665e] shrink-0" aria-hidden="true" />
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !['dashboard', 'quotes', 'clients', 'catalog'].includes(activeTab)) {
                    setActiveTab('quotes');
                    setViewMode('list');
                  }
                }}
                placeholder="Buscar cotizaciones, folios o clientes..."
                aria-label="Buscar cotizaciones o clientes"
              />
              {globalSearch && (
                <button
                  type="button"
                  aria-label="Limpiar búsqueda"
                  onClick={() => setGlobalSearch('')}
                  className="cq-topbar-clear"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="cq-topbar-actions">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowAlertsPopover((prev) => !prev)}
                  className="cq-bell-btn"
                  aria-label="Cotizaciones pendientes por cerrar"
                  aria-expanded={showAlertsPopover}
                  title="Pendientes por cerrar"
                >
                  <Bell className="w-4 h-4" aria-hidden="true" />
                  {pendingActionQuotes.length > 0 && (
                    <span className="cq-bell-badge tabular-nums">{pendingActionQuotes.length}</span>
                  )}
                </button>

                {showAlertsPopover && (
                  <div className="cq-alerts-popover" role="region" aria-label="Seguimiento rápido">
                    <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-[#eef2f0]">
                      <strong className="text-xs font-bold text-[#173c2b]">Seguimiento rápido</strong>
                      <button
                        type="button"
                        onClick={() => setShowAlertsPopover(false)}
                        className="text-xs text-[#52665e] hover:text-[#173c2b]"
                        aria-label="Cerrar avisos"
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    {pendingActionQuotes.length === 0 ? (
                      <p className="text-xs text-[#52665e] py-1">
                        Todo al día. No tienes borradores ni cotizaciones enviadas pendientes.
                      </p>
                    ) : (
                      <ul className="space-y-1.5 max-h-56 overflow-y-auto">
                        {pendingActionQuotes.slice(0, 5).map((q) => (
                          <li key={q.id}>
                            <button
                              type="button"
                              onClick={() => {
                                setShowAlertsPopover(false);
                                setActiveQuote(q);
                                setActiveTab('quotes');
                                setViewMode('editor');
                              }}
                              className="w-full text-left p-2 rounded-lg hover:bg-[#f3f6f4] transition flex items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <span className="block text-xs font-bold text-[#173c2b] truncate">
                                  {documentFolio(q) || 'Borrador'} · {q?.clientName || 'Sin cliente'}
                                </span>
                                <span className="block text-[11px] text-[#52665e]">
                                  {documentWorkflowStatus(q)}
                                </span>
                              </div>
                              <span className="text-[11px] font-bold text-[#087348] shrink-0">Abrir</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>

              {account ? (() => {
                const profileId = formatProfileIdentity(account, company);
                return (
                  <>
                  <button
                    type="button"
                    onClick={() => setActiveTab('settings')}
                    className="cq-profile-stacked"
                    title="Configurar titular y empresa"
                  >
                    {company.logo ? (
                      <img src={company.logo} alt="" className="w-8 h-8 rounded-full object-cover shrink-0 border border-[#dce4e0]" />
                    ) : (
                      <span className="cq-profile-avatar">
                        {profileId.initial}
                      </span>
                    )}
                    <span className="cq-profile-lines">
                      <strong className="cq-profile-user">
                        {profileId.userLabel}
                      </strong>
                      <small className="cq-profile-company">
                        {profileId.companyLabel}
                      </small>
                    </span>
                  </button>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="cq-mobile-logout-btn"
                      title="Cerrar sesión"
                      aria-label="Cerrar sesión"
                    >
                      <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Salir</span>
                    </button>
                  </>
                );
              })() : (
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError('');
                    setShowAuthPassword(false);
                    setShowAuthModal(true);
                  }}
                  className="cq-topbar-login-btn"
                >
                  Iniciar sesión
                </button>
              )}

              <button
                type="button"
                onClick={handleCreateNewQuote}
                className="cq-topbar-cta"
              >
                <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Nueva Cotización</span>
              </button>
            </div>
          </header>

          <main id="cotiq-main" tabIndex={-1} className="cq-main-content w-full flex-1 mx-auto">

        {/* ==================== PESTAÑA 0: DASHBOARD ==================== */}
        {activeTab === 'dashboard' && (
          <div className="cq-dashboard space-y-6">
            <div className="cq-dashboard-hero-clean">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#132a20]">
                    ¡Hola, {company.name?.trim() || account?.email?.split('@')[0] || 'Bienvenido'}!
                  </h1>
                  <p className="mt-1 text-sm text-[#52665e]">
                    {visibleQuotes.length === 0
                      ? 'Bienvenido a Cotia. Crea tu primera cotización en segundos.'
                      : `Bienvenido a Cotia. Tienes ${draftQuotesCount} borrador${draftQuotesCount === 1 ? '' : 'es'} y ${sentQuotesCount} enviada${sentQuotesCount === 1 ? '' : 's'} por cerrar.`}
                  </p>
                </div>
                {quoteHasMeaningfulContent(activeQuote) && (
                  <button
                    type="button"
                    onClick={() => { setActiveTab('quotes'); setViewMode('editor'); }}
                    className="cq-link-btn inline-flex items-center gap-1.5"
                  >
                    <PenTool size={14} aria-hidden="true" />
                    Continuar borrador en curso
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={handleCreateNewQuote}
                className="cq-btn-hero-full"
              >
                <FileText size={18} aria-hidden="true" />
                Crear Nueva Cotización
              </button>
            </div>

            <div className="cq-kpi-grid">
              <div className="cq-kpi-card">
                <span className="cq-kpi-label">Monto Cotizado (Total)</span>
                <strong className="cq-kpi-value tabular-nums">
                  ${totalCotizadoSum.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <small>MXN</small>
                </strong>
                <span className="cq-kpi-meta">
                  Aprobado: ${totalAprobadoSum.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MXN
                </span>
              </div>

              <div className="cq-kpi-card">
                <span className="cq-kpi-label">Cotizaciones Creadas</span>
                <strong className="cq-kpi-value tabular-nums">{visibleQuotes.length}</strong>
                <span className="cq-kpi-meta">
                  {draftQuotesCount} borrador{draftQuotesCount === 1 ? '' : 'es'} · {approvedQuotesCount} aprobada{approvedQuotesCount === 1 ? '' : 's'}
                </span>
              </div>

              <div className="cq-kpi-card">
                <span className="cq-kpi-label">Tasa de Aprobación</span>
                <strong className="cq-kpi-value cq-kpi-value--emerald tabular-nums">{approvalRatePercent}%</strong>
                <span className="cq-kpi-meta">
                  {approvedQuotesCount} de {visibleQuotes.length} cerradas
                </span>
              </div>
            </div>

            <div className="cq-dashboard-columns">
              <section className="cq-card cq-recent-table-card" aria-labelledby="dashboard-recent-title">
                <div className="cq-card-header">
                  <div>
                    <h2 id="dashboard-recent-title" className="text-base font-bold text-[#173c2b]">Cotizaciones Recientes</h2>
                    <p className="text-xs text-[#52665e]">Accede directo al PDF, edición, póliza o WhatsApp.</p>
                  </div>
                  {visibleQuotes.length > 0 && (
                    <button
                      type="button"
                      onClick={() => { setActiveTab('quotes'); setViewMode('list'); }}
                      className="cq-link-btn"
                    >
                      Ver todas ({visibleQuotes.length})
                    </button>
                  )}
                </div>

                {recentDashboardQuotes.length === 0 ? (
                  <div className="cq-empty-inline">
                    <p>
                      {normalizedGlobalSearch
                        ? 'No hay cotizaciones que coincidan con tu búsqueda.'
                        : 'Todavía no hay cotizaciones registradas.'}
                    </p>
                    <button type="button" onClick={handleCreateNewQuote} className="cq-btn-outline">
                      <Plus size={15} aria-hidden="true" /> Crear primera cotización
                    </button>
                  </div>
                ) : (
                  <div className="cq-table-scroll">
                    <table className="cq-table">
                      <thead>
                        <tr>
                          <th>Código</th>
                          <th>Cliente</th>
                          <th>Monto</th>
                          <th>Fecha</th>
                          <th>Estatus</th>
                          <th className="text-right">Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentDashboardQuotes.map((q) => {
                          const tot = quoteTotals(q).totalVal;
                          const wfStatus = documentWorkflowStatus(q);
                          const folioTitle = documentFolio(q) || 'Borrador';
                          return (
                            <tr key={q.id}>
                              <td className="font-bold text-[#173c2b] whitespace-nowrap">{folioTitle}</td>
                              <td className="max-w-[180px] truncate">{q?.clientName || 'Por confirmar'}</td>
                              <td className="font-semibold tabular-nums whitespace-nowrap">
                                ${tot.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span className="text-[11px] font-medium text-[#52665e]">MXN</span>
                              </td>
                              <td className="text-xs text-[#52665e] whitespace-nowrap">{q?.date || '—'}</td>
                              <td>
                                <span className={`cq-status-pill is-${wfStatus.toLowerCase()}`}>
                                  {wfStatus === 'Aprobado' ? 'Aprobado ✓' : wfStatus}
                                </span>
                              </td>
                              <td>
                                <div className="cq-row-actions">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const issue = waterproofIssue(q) || quoteTotals(q).invalid;
                                      if (issue) { notify(issue); return; }
                                      setWaterproofPending(false);
                                      setActiveQuote(q);
                                      setActiveTab('quotes');
                                      setViewMode('preview');
                                    }}
                                    className="cq-row-btn cq-row-btn--primary"
                                    title="Ver PDF"
                                  >
                                    Ver PDF
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setWaterproofPending(false);
                                      setWaterproofVoiceRequest(null);
                                      setReviewSaveError('');
                                      setActiveQuote(q);
                                      setActiveTab('quotes');
                                      setViewMode('editor');
                                    }}
                                    className="cq-row-btn"
                                  >
                                    Editar
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setActiveQuote(q);
                                      setActiveTab('quotes');
                                      setEditorTool('warranty');
                                    }}
                                    className="cq-row-btn"
                                  >
                                    Póliza
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleWhatsAppForQuote(q)}
                                    className="cq-row-btn cq-row-btn--whatsapp"
                                  >
                                    WhatsApp
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              <aside className="space-y-4">
                <section className="cq-card" aria-labelledby="dashboard-pdfs-title">
                  <div className="cq-card-header">
                    <h2 id="dashboard-pdfs-title" className="text-base font-bold text-[#173c2b]">Últimos PDF</h2>
                    <FileText className="w-4 h-4 text-[#087348]" aria-hidden="true" />
                  </div>
                  {recentPdfQuotes.length === 0 ? (
                    <p className="text-xs text-[#52665e]">
                      Tus cotizaciones válidas listas para exportar aparecerán aquí para abrir su PDF en 1 clic.
                    </p>
                  ) : (
                    <div className="cq-pdf-thumb-grid">
                      {recentPdfQuotes.map((q) => {
                        const tot = quoteTotals(q).totalVal;
                        const folio = documentFolio(q) || 'Borrador';
                        return (
                          <button
                            key={q.id}
                            type="button"
                            onClick={() => {
                              setWaterproofPending(false);
                              setActiveQuote(q);
                              setActiveTab('quotes');
                              setViewMode('preview');
                            }}
                            className="cq-pdf-thumb-card"
                            title={`Abrir PDF de ${folio}`}
                          >
                            <div className="cq-a4-sheet" aria-hidden="true">
                              <div className="cq-a4-sheet-head">
                                <span className="cq-a4-dot" />
                                <span className="cq-a4-head-bar" />
                              </div>
                              <div className="cq-a4-sheet-body">
                                <span className="cq-a4-line w-4/5" />
                                <span className="cq-a4-line w-3/5" />
                                <div className="cq-a4-table-box">
                                  <span className="cq-a4-line w-full" />
                                  <span className="cq-a4-line w-5/6" />
                                  <span className="cq-a4-line w-2/3" />
                                </div>
                              </div>
                              <div className="cq-a4-sheet-foot">
                                <span className="cq-a4-badge-total" />
                                <span className="cq-a4-qr-box" />
                              </div>
                            </div>
                            <strong className="cq-pdf-thumb-folio">{folio}</strong>
                            <span className="cq-pdf-thumb-client">{q?.clientName || 'Sin cliente'}</span>
                            <span className="cq-pdf-thumb-amount tabular-nums">
                              ${tot.toLocaleString('es-MX', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} MXN
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </section>

                <section className="cq-card" aria-labelledby="dashboard-quick-title">
                  <h2 id="dashboard-quick-title" className="text-base font-bold text-[#173c2b] mb-3">Acciones Rápidas</h2>
                  <div className="cq-quick-actions">
                    <button
                      type="button"
                      onClick={() => {
                        const target = recentPdfQuotes[0] || activeQuote;
                        handleWhatsAppForQuote(target);
                      }}
                      className="cq-quick-action-btn"
                    >
                      <Send className="w-4 h-4 text-[#087348]" aria-hidden="true" />
                      <div>
                        <strong>Enviar por WhatsApp</strong>
                        <small>Comparte la cotización más reciente</small>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('catalog')}
                      className="cq-quick-action-btn"
                    >
                      <Package className="w-4 h-4 text-[#087348]" aria-hidden="true" />
                      <div>
                        <strong>Ver Catálogo</strong>
                        <small>{scopedCatalog.length} conceptos configurados</small>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('clients')}
                      className="cq-quick-action-btn"
                    >
                      <Users className="w-4 h-4 text-[#087348]" aria-hidden="true" />
                      <div>
                        <strong>Clientes Frecuentes</strong>
                        <small>{visibleClients.length} clientes guardados</small>
                      </div>
                    </button>
                  </div>
                </section>
              </aside>
            </div>
          </div>
        )}

        {/* ==================== PESTAÑA 1: COTIZACIONES ==================== */}
        {activeTab === 'quotes' && viewMode === 'list' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100">Cotizaciones</h1>
                <p className="mt-1 text-sm text-slate-400">Prepara tus propuestas y lleva el seguimiento de cada cliente.</p>
              </div>
              <div className="flex flex-wrap gap-2 self-start">
                {quoteHasMeaningfulContent(activeQuote) && (
                  <button
                    type="button"
                    onClick={() => setViewMode('editor')}
                    className="bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-emerald-500/30 font-semibold px-4 py-2.5 rounded-xl text-sm flex items-center gap-2"
                  >
                    <PenTool size={16} aria-hidden="true" />Continuar borrador
                  </button>
                )}
                <button type="button" onClick={handleCreateNewQuote} className="bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold px-4 py-2.5 rounded-xl text-sm flex items-center gap-2">
                  <Plus size={18} aria-hidden="true" />Nueva Cotización
                </button>
              </div>
            </div>

            {visibleQuotes.length>0 && <div className="cotiq-stats grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="cotiq-stat bg-slate-900/60 border border-slate-800 p-4 rounded-2xl">
                <span className="text-[11px] font-semibold text-slate-400 block mb-1">Total Cotizado</span>
                <span className="text-xl font-bold text-slate-100 tabular-nums">
                  ${totalCotizadoSum.toLocaleString('es-MX', {minimumFractionDigits: 2,maximumFractionDigits:2})} <span className="text-xs font-normal text-slate-500">MXN</span>
                </span>
              </div>
              <div className="cotiq-stat bg-slate-900/60 border border-slate-800 p-4 rounded-2xl">
                <span className="text-[11px] font-semibold text-slate-400 block mb-1">Monto Aprobado / Cerrado</span>
                <span className="text-xl font-bold text-emerald-400 tabular-nums">
                  ${totalAprobadoSum.toLocaleString('es-MX', {minimumFractionDigits: 2,maximumFractionDigits:2})} <span className="text-xs font-normal text-slate-500">MXN</span>
                </span>
              </div>
              <div className="cotiq-stat cotiq-stat-action bg-slate-900/60 border border-slate-800 p-4 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 block">Total Registros</span>
                  <span className="text-xl font-bold text-slate-100 tabular-nums">{visibleQuotes.length} Docs</span>
                </div>
              </div>
            </div>}

            {visibleQuotes.length>0 && <div className="cotiq-filter-row flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex gap-2 overflow-x-auto">
                {['todos', 'Borrador', 'Enviado', 'Aprobado'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`cotiq-filter px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${
                      statusFilter === st ? 'is-active bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-slate-900 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>}

            {activeAccountId && <PreservedRoofDocuments />}
            {visibleQuotes.length === 0 ? (
              <div className="cotiq-empty-state grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] overflow-hidden rounded-2xl bg-slate-900/40 border border-slate-800">
                <section className="cotiq-empty-main flex flex-col justify-center p-7 sm:p-10">
                  <div className="cotiq-empty-icon w-12 h-12 bg-emerald-500/10 text-emerald-400 flex items-center justify-center rounded-2xl border border-emerald-500/20">
                    <FileText className="w-7 h-7" />
                  </div>
                  <h2 className="mt-5 text-xl sm:text-2xl font-bold tracking-tight text-slate-100">Tu próxima cotización empieza aquí</h2>
                  <p className="mt-2 max-w-lg text-sm leading-6 text-slate-400">
                    Elige un servicio confirmado, introduce los metros cuadrados y revisa tu cotización. Crea una cuenta gratis para recibir 3 créditos de bienvenida y emitir tus folios.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={handleCreateNewQuote}
                      className="bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold px-4 py-2.5 rounded-xl text-sm flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />Crear primera cotización
                    </button>
                    <button
                      onClick={()=>setActiveTab('catalog')}
                      className="cq-onboarding-service font-semibold px-4 py-2.5 rounded-xl text-sm flex items-center gap-2"
                    >
                      <Package className="w-4 h-4" aria-hidden="true" />Configurar mis servicios
                    </button>
                  </div>
                </section>
                <aside className="cotiq-empty-guide p-7 sm:p-8 bg-slate-950/60 border-t lg:border-t-0 lg:border-l border-slate-800">
                  <h3 className="text-sm font-semibold text-slate-100">Un flujo sencillo para cotizar</h3>
                  <ol className="mt-5 space-y-5">
                    <li className="flex gap-3">
                      <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-xs flex items-center justify-center shrink-0">1</span>
                      <div>
                        <p className="text-sm font-semibold text-slate-200">Elige tu servicio</p>
                        <p className="mt-0.5 text-xs leading-5 text-slate-400">Reutiliza una tarifa confirmada de tu catálogo.</p>
                      </div>
                    </li>
                    <li className="flex gap-3">
                      <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-xs flex items-center justify-center shrink-0">2</span>
                      <div>
                        <p className="text-sm font-semibold text-slate-200">Introduce la superficie</p>
                        <p className="mt-0.5 text-xs leading-5 text-slate-400">Escribe los metros cuadrados y agrega solo los trabajos necesarios.</p>
                      </div>
                    </li>
                    <li className="flex gap-3">
                      <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-xs flex items-center justify-center shrink-0">3</span>
                      <div>
                        <p className="text-sm font-semibold text-slate-200">Revisa y comparte</p>
                        <p className="mt-0.5 text-xs leading-5 text-slate-400">Confirma los datos del documento y descarga el PDF para enviarlo.</p>
                      </div>
                    </li>
                  </ol>
                </aside>
              </div>
            ) : (
              <div className="cq-quotes-list grid grid-cols-1 md:grid-cols-2 gap-3">
                {visibleQuotes
                  .filter(q => statusFilter === 'todos' || documentWorkflowStatus(q) === statusFilter)
                  .filter(quoteMatchesGlobalSearch)
                  .map((q) => {
                    const tot = quoteTotals(q).totalVal;
                    const acceptance=acceptanceStatus(q);
                    const folioTitle = documentFolio(q) || 'Borrador sin folio';

                    return (
                      <div key={q.id} data-quote-id={q.id} className="cq-quote-row bg-slate-900/60 border border-slate-800 p-4 rounded-2xl flex justify-between items-start gap-3 hover:border-slate-700 transition-colors">
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="cq-quote-folio font-bold text-sm text-slate-100">{folioTitle}</span>
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                              acceptance.kind==='changed' ? 'bg-amber-500/10 text-amber-300' : q?.status === 'Aprobado' ? 'bg-emerald-500/20 text-emerald-400' : q?.status === 'Enviado' ? 'bg-indigo-500/20 text-indigo-300' : 'bg-slate-800 text-slate-400'
                            }`}>
                              {acceptance.kind==='changed'?'Aceptación por renovar':q?.status || 'Borrador'}
                            </span>
                            {pendingOfflineQuotes.some((entry) => entry.id === q.id) && (
                              <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-amber-500/10 text-amber-300">
                                Crédito pendiente
                              </span>
                            )}
                          </div>
                          <p className="cq-quote-client text-xs text-slate-200 font-medium truncate">{q?.clientName || 'Cliente por confirmar'}</p>
                          <p className="text-[11px] text-slate-500">{q?.type || 'Cotización'} · {q?.date}</p>
                        </div>

                        <div className="text-right space-y-2 shrink-0">
                          <p className="text-sm font-bold text-slate-100 tabular-nums">
                            ${tot.toLocaleString('es-MX', { minimumFractionDigits: 2,maximumFractionDigits:2 })}
                          </p>
                          <div className="flex gap-1.5 justify-end items-center relative">
                            <button
                              type="button"
                              onClick={() => { setWaterproofPending(false); setWaterproofVoiceRequest(null); setReviewSaveError(''); setActiveQuote(q); setViewMode('editor'); }}
                              className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-lg text-xs font-semibold min-h-[34px]"
                            >
                              Editar
                            </button>
                            {(documentWorkflowStatus(q) === 'Aprobado' || q.warrantyPolicy) && (
                              <button
                                type="button"
                                onClick={() => { setActiveQuote(q); setEditorTool('warranty'); }}
                                className="bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-500/40 px-2.5 py-1.5 rounded-lg text-xs font-bold min-h-[34px] inline-flex items-center gap-1"
                              >
                                <Award className="w-3.5 h-3.5" /> Póliza
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => { const issue = waterproofIssue(q) || quoteTotals(q).invalid; if (issue) { notify(issue); return; } setWaterproofPending(false); setActiveQuote(q); setViewMode('preview'); }}
                              className="bg-emerald-500 hover:bg-emerald-400 text-emerald-950 px-3 py-1.5 rounded-lg text-xs font-bold min-h-[34px]"
                            >
                              PDF
                            </button>
                            <button
                              type="button"
                              aria-label={`Más opciones para ${folioTitle}`}
                              aria-expanded={openCardMenuId === q.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                setOpenCardMenuId(current => current === q.id ? null : q.id);
                              }}
                              className="bg-slate-800 hover:bg-slate-700 text-slate-300 p-1.5 rounded-lg min-h-[34px] min-w-[34px] flex items-center justify-center"
                            >
                              <MoreVertical className="w-4 h-4" />
                            </button>

                            {openCardMenuId === q.id && (
                              <div
                                onClick={(e) => e.stopPropagation()}
                                className="absolute right-0 top-10 z-30 w-44 rounded-xl border border-slate-700 bg-slate-900 p-1.5 shadow-2xl text-left text-xs space-y-1"
                              >
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenCardMenuId(null);
                                    const issue = waterproofIssue(q) || quoteTotals(q).invalid;
                                    if (issue) { notify(issue); return; }
                                    setWaterproofPending(false);
                                    setActiveQuote(q);
                                    setViewMode('client_web');
                                  }}
                                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-emerald-300 hover:bg-slate-800 font-medium"
                                >
                                  <Users className="w-3.5 h-3.5" /> Presentar al cliente
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenCardMenuId(null);
                                    setActiveQuote(q);
                                    setEditorTool('warranty');
                                  }}
                                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-emerald-300 hover:bg-slate-800 font-medium"
                                >
                                  <Award className="w-3.5 h-3.5" /> Póliza de garantía
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenCardMenuId(null);
                                    handleDuplicateQuote(q);
                                  }}
                                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-slate-200 hover:bg-slate-800 font-medium"
                                >
                                  <Copy className="w-3.5 h-3.5" /> Duplicar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenCardMenuId(null);
                                    handleDeleteQuote(q.id);
                                  }}
                                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-rose-400 hover:bg-rose-950/60 font-medium"
                                >
                                  <Trash2 className="w-3.5 h-3.5" /> Eliminar
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}

          </div>
        )}

        {/* ==================== EDITOR DE COTIZACIÓN ==================== */}
        {activeTab === 'quotes' && viewMode === 'editor' && (
          <div className="cotiq-editor">
            
            <div className="cotiq-editor-heading flex flex-wrap items-center justify-between pb-2 gap-3">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setViewMode('list')}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 p-2 rounded-xl text-xs font-semibold flex items-center gap-1"
                  title="Volver a la lista"
                  aria-label="Volver a cotizaciones"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-base font-bold text-slate-100">{activeQuote.type==='Cotización'?'Cotización':`Editor de ${activeQuote.type}`}</h1>
                    <span className="text-xs text-slate-400">{documentFolio(activeQuote) || 'Folio pendiente'}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditorTool('warranty')}
                  className="px-3 py-1.5 rounded-xl border border-emerald-500/30 bg-emerald-950/30 hover:bg-emerald-950/50 text-xs font-semibold text-emerald-300 flex items-center gap-1.5"
                >
                  <Award size={14} aria-hidden="true" />Póliza Garantía
                </button>
                <button
                  type="button"
                  onClick={() => setEditorTool('warehouse')}
                  className="px-3 py-1.5 rounded-xl border border-emerald-500/30 bg-emerald-950/30 hover:bg-emerald-950/50 text-xs font-semibold text-emerald-300 flex items-center gap-1.5"
                >
                  <Package size={14} aria-hidden="true" />Surtido Bodega
                </button>
                <button
                  type="button"
                  onClick={() => document.getElementById('roof-photo-diagnosis')?.scrollIntoView({ behavior: 'smooth' })}
                  className="px-3 py-1.5 rounded-xl border border-slate-700 bg-slate-900/70 hover:bg-slate-800 text-xs font-semibold text-slate-200 flex items-center gap-1.5"
                >
                  <ImageIcon size={14} aria-hidden="true" />
                  Diagnóstico Fotos{activeQuote.photos?.length ? ` (${activeQuote.photos.length})` : ''}
                </button>
                <button
                  type="button"
                  onClick={() => setEditorTool('financial')}
                  className="px-3 py-1.5 rounded-xl border border-slate-700 bg-slate-900/70 hover:bg-slate-800 text-xs font-semibold text-slate-200 flex items-center gap-1.5"
                >
                  <SlidersHorizontal size={14} aria-hidden="true" />
                  {Number(activeQuote.discount || 0) > 0 || Number(activeQuote.advancePercent || 0) > 0
                    ? `Desc. ${activeQuote.discount || 0}% · Ant. ${activeQuote.advancePercent || 0}%`
                    : 'Anticipo / Desc.'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditorTool('margin')}
                  className="px-3 py-1.5 rounded-xl border border-amber-500/30 bg-amber-950/30 hover:bg-amber-950/50 text-xs font-semibold text-amber-300 flex items-center gap-1.5"
                >
                  <Calculator size={14} aria-hidden="true" />Margen
                </button>
                <button type="button" aria-label="Herramientas" title="Herramientas de cotización" className="cotiq-editor-tool-button" onClick={() => setEditorTool('tools')}><Settings size={16} aria-hidden="true" />Más</button>
              </div>
            </div>

            <WaterproofQuotePanel
              key={activeQuote.id}
              catalog={scopedCatalog}
              clients={visibleClients}
              onSelectClient={handleSelectClient}
              onSaveClient={handleSaveQuoteClient}
              quote={activeQuote}
              generalTerms={company.defaultTerms}
              companyName={documentIssuer(activeQuote).name}
              company={company}
              quotes={visibleQuotes}
              tool={editorTool}
              onTool={tool => { if (tool === 'voice') setVoiceFeedback(''); setEditorTool(tool); }}
              onPhotoUpload={handlePhotoUpload}
              onApply={next => setActiveQuote(current => prepareNewCommercialData(typeof next === 'function' ? next(current) : next, company, visibleQuotes))}
              onSaveTemplate={handleSaveTemplate}
              onPendingChange={setWaterproofPending}
              voiceRequest={waterproofVoiceRequest}
              onVoiceHandled={setWaterproofVoiceRequest}
              onReview={() => { if (waterproofPending) { notify('Completa el servicio, la superficie y las cantidades indicadas antes de revisar.'); return; } setReviewSaveError(''); setActiveQuote(current => prepareNewCommercialData(current, company, visibleQuotes)); setReviewOpen(true); }}
            />

            <RoofPhotoDiagnosisPanel
              quote={activeQuote}
              onChange={(nextQuote) => setActiveQuote(nextQuote)}
              onPhotoUpload={handlePhotoUpload}
            />

            {reviewOpen && <QuoteReview quote={activeQuote} company={company} quotes={visibleQuotes} saveError={reviewSaveError} onOpenPlans={() => { setReviewOpen(false); setReviewSaveError(''); setActiveTab('plans'); }} onSaveBusiness={issuer=>saveCompanyData({...company,name:issuer.name||'',phone:issuer.phone||'',email:issuer.email||''})} generalTerms={company.defaultTerms} onChange={next => { setReviewSaveError(''); setActiveQuote(next); }} onClose={() => { setReviewOpen(false); setReviewSaveError(''); }} onSave={handleSaveActiveQuote} onSignIssuer={() => openSignatureModal('issuer')} onPdf={() => { if (canUseQuote()) { setReviewOpen(false); setViewMode('preview'); } }} onClient={() => { if (canUseQuote()) { setReviewOpen(false); setViewMode('client_web'); window.scrollTo(0,0); } }} onShare={handleWhatsApp} />}
            {editorTool && editorTool !== 'warranty' && <EditorToolDialog key={editorTool} title={({tools:'Herramientas de cotización',voice:'Cotizar por texto o voz',conditions:'Condiciones comerciales',manual:'Edición manual',signatures:'Firmas del documento',financial:'Anticipo y descuento',margin:'Margen privado',warehouse:'Lista de surtido para bodega'})[editorTool]} description={editorTool === 'warehouse' ? 'Panel privado para calcular cubetas, rollos y materiales comerciales antes de ir a tienda.' : 'Los cambios se mantienen en tu cotización. Guarda el documento desde la revisión.'} onClose={() => { if (isListening) toggleVoice(); setEditorTool(null); }}>
            {editorTool === 'warehouse' && (
              <WarehouseOrderModal quote={activeQuote} onNotify={notify} />
            )}
            {editorTool === 'tools' && <div className="cotiq-tool-grid">
              <button type="button" onClick={() => setEditorTool('warranty')}><Award size={18} aria-hidden="true" />Póliza de garantía (post-obra)</button>
              <button type="button" onClick={() => setEditorTool('warehouse')}><Package size={18} aria-hidden="true" />Surtido de material (bodega)</button>
              <button type="button" onClick={() => setEditorTool('manual')}><FileText size={18} aria-hidden="true" />Edición manual completa</button>
              <button type="button" onClick={() => setEditorTool('margin')}><Calculator size={18} aria-hidden="true" />Calculadora de margen</button>
              <button type="button" onClick={() => setEditorTool('signatures')}><PenTool size={18} aria-hidden="true" />Firmas</button>
              <button type="button" onClick={() => setEditorTool('financial')}><SlidersHorizontal size={18} aria-hidden="true" />Anticipo y descuento</button>
              <button type="button" onClick={handleConvertType}><ArrowRightLeft size={18} aria-hidden="true" />{activeQuote.type === 'Cotización' ? 'Convertir a Recibo' : 'Convertir a Cotización'}</button>
              <label>Estado del documento<select aria-label="Estado del documento" value={documentWorkflowStatus(activeQuote)} onChange={e => setActiveQuote({ ...activeQuote, status:e.target.value })}><option>Borrador</option><option>Enviado</option><option>Aprobado</option></select></label>
            </div>}
            {/* CALCULADORA PRIVADA DE MARGEN */}
            {editorTool === 'margin' && (
              <div className="bg-amber-950/20 border border-amber-500/40 p-4 rounded-2xl space-y-3">
                <div className="flex items-center justify-between border-b border-amber-500/20 pb-2">
                  <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                    <Calculator className="w-4 h-4 text-amber-400" /> Calculadora de Margen de Utilidad (Panel Privado)
                  </span>
                  <span className="text-[10px] text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded">Solo visible para ti</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <label className="text-amber-200/80 block mb-1">Costo Insumos / Materiales ($)</label>
                    <input 
                      type="number"
                      placeholder="0.00"
                      value={costMaterials}
                      onChange={(e) => setCostMaterials(e.target.value)}
                      className="w-full bg-slate-950 border border-amber-500/30 rounded-xl p-2 text-slate-100 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-amber-200/80 block mb-1">Costo Mano de Obra ($)</label>
                    <input 
                      type="number"
                      placeholder="0.00"
                      value={costLabor}
                      onChange={(e) => setCostLabor(e.target.value)}
                      className="w-full bg-slate-950 border border-amber-500/30 rounded-xl p-2 text-slate-100 focus:outline-none"
                    />
                  </div>

                  <div className="bg-slate-950 p-2 rounded-xl border border-amber-500/20 flex flex-col justify-center">
                    <span className="text-[10px] text-slate-400 block">Costo Directo Total</span>
                    <span className="font-bold text-slate-200 text-sm tabular-nums">${totalDirectCost.toLocaleString('es-MX', {minimumFractionDigits: 2})}</span>
                  </div>

                  <div className="bg-amber-500/10 p-2 rounded-xl border border-amber-500/30 flex flex-col justify-center">
                    <span className="text-[10px] text-amber-300 block">Utilidad Neta Real</span>
                    <span className="font-extrabold text-amber-400 text-base tabular-nums">${netProfit.toLocaleString('es-MX', {minimumFractionDigits: 2})} ({marginPercent}%)</span>
                  </div>
                </div>
              </div>
            )}

            {/* Generador Express por Texto / Dictado Mágico */}
            {editorTool === 'voice' && <div className="cotiq-express rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                  <Mic className="w-4 h-4 text-emerald-400" /> Texto o voz
                </span>
                
                <div className="flex items-center gap-2">
                  {!(activeQuote.waterproof || activeQuote.residentialDraft) && <select
                    aria-label="Proveedor de IA externa"
                    value={selectedAiModel}
                    onChange={(e) => setSelectedAiModel(e.target.value)}
                    className="text-[11px] bg-slate-950 border border-slate-700 text-slate-300 rounded-lg px-2 py-1 focus:outline-none focus:border-emerald-500"
                  >
                    {AI_MODELS.map(m => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>}
                  <button
                    type="button"
                    onClick={toggleVoice}
                    className={`text-[11px] px-2.5 py-1 rounded-lg border flex items-center gap-1 transition-colors ${
                      isListening 
                        ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse' 
                        : 'bg-slate-950 text-slate-300 border-slate-700 hover:text-white'
                    }`}
                  >
                    {isListening ? <span className="w-2 h-2 rounded-full bg-rose-500 mr-1 animate-ping"></span> : <Mic className="w-3.5 h-3.5" />}
                    {isListening ? 'Detener (Escuchando...)' : 'Dictar todo'}
                  </button>
                </div>
              </div>

              <div className="flex gap-2">
                <input 
                  type="text"
                  aria-label="Instrucción para cotizar"
                  placeholder='Ej. Cotiza 50 m² de impermeabilización acrílica'
                  value={smartPromptText}
                  onChange={(e) => { setSmartPromptText(e.target.value); setVoiceFeedback(''); }}
                  onKeyDown={(e) => e.key === 'Enter' && handleProcessSmartPrompt()}
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
                />
                <button
                  disabled={isProcessingPrompt}
                  onClick={handleProcessSmartPrompt}
                  className="bg-emerald-500 hover:bg-emerald-400 text-emerald-950 text-xs font-bold px-4 py-2 rounded-xl transition-colors shadow-lg shadow-emerald-500/20 flex-shrink-0"
                >
                  {isProcessingPrompt ? 'Procesando…' : 'Interpretar'}
                </button>
              </div>
              <p className="cotiq-ai-status">Las instrucciones de superficie usan tu catálogo local, sin IA externa. Los demás servicios de IA no están verificados; en desarrollo aislado están desactivados. El dictado depende del navegador.</p>
              {voiceFeedback && <p role="status" className="cotiq-voice-feedback">{voiceFeedback}</p>}
            </div>}

            {/* Condiciones */}
            {editorTool === 'conditions' && <section className="cotiq-conditions space-y-3">

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="text-slate-400 block mb-1 font-medium">Plazo de Ejecución (Días Hábiles)</label>
                  <input 
                    type="text"
                    aria-label="Plazo de ejecución"
                    placeholder="Ej. 8 días hábiles a partir del anticipo"
                    value={activeQuote.executionDays}
                    onChange={(e) => setActiveQuote({ ...activeQuote, executionDays: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-slate-500"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1 font-medium">Garantía Escrita Ofrecida</label>
                  <input 
                    type="text"
                    aria-label="Garantía del documento"
                    placeholder="Garantía confirmada por el negocio, si se ofrece"
                    value={activeQuote.warrantyInfo}
                    onChange={(e) => setActiveQuote({ ...activeQuote, warrantyInfo: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-slate-500"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1 font-medium">Esquema de Pagos por Hitos</label>
                  <input 
                    type="text"
                    aria-label="Condiciones de pago del documento"
                    placeholder="Ej. 50% Anticipo, 30% Avance, 20% Finiquito"
                    value={activeQuote.paymentMilestones}
                    onChange={(e) => setActiveQuote({ ...activeQuote, paymentMilestones: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-slate-500"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1 text-xs">
                <input 
                  type="checkbox"
                  id="inflationToggle"
                  checked={activeQuote.inflationClause}
                  onChange={(e) => setActiveQuote({ ...activeQuote, inflationClause: e.target.checked })}
                  className="rounded border-slate-800 text-emerald-500 focus:ring-0"
                />
                <label htmlFor="inflationToggle" className="text-slate-300">
                  Incluir Cláusula de Ajuste por Inflación de Materiales
                </label>
              </div>

              <p>El trabajo incluido se modifica en «Alcance del servicio», dentro del editor. Estos ajustes corresponden únicamente a esta cotización.</p>

              <div>
                <label className="text-rose-400 block mb-1 text-xs font-semibold flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" /> Exclusiones (Lo que NO incluye el presupuesto)
                </label>
                <textarea 
                  rows={2}
                  aria-label="Exclusiones del documento"
                  placeholder="Ej. No incluye licencias municipales, retiro de escombro fuera de obra..."
                  value={activeQuote.exclusions}
                  onChange={(e) => setActiveQuote({ ...activeQuote, exclusions: e.target.value })}
                  className="w-full bg-slate-950 border border-rose-950/60 rounded-xl p-2.5 text-xs text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-rose-500/50"
                />
              </div>
            </section>}

            {editorTool === 'manual' && <section className="cotiq-manual">
            {scopedCatalog.length > 0 && (
              <div className="bg-slate-900/50 border border-slate-800 p-3 rounded-2xl flex items-center justify-between gap-2 overflow-x-auto">
                <span className="text-xs font-semibold text-slate-400 flex items-center gap-1 flex-shrink-0">
                  <Package className="w-3.5 h-3.5 text-emerald-400" /> Insertar del Catálogo:
                </span>
                <div className="flex gap-2">
                  {scopedCatalog.map((cat, idx) => (
                    <button
                      key={cat.id ?? `catalog-select-${idx}`}
                      onClick={() => handleSelectCatalogItem(cat)}
                      className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 rounded-lg border border-slate-700 transition-colors flex-shrink-0"
                    >
                      + {cat?.concept} (${cat?.price})
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
3. Partidas y Precios Unitarios
                </span>
                <div className="flex flex-wrap gap-2">
                  <input
                    ref={quoteFileInputRef}
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.webp,.bmp,application/pdf,image/jpeg,image/png,image/webp,image/bmp"
                    onChange={handleQuoteFileChange}
                    className="hidden"
                    aria-label="Seleccionar cotización en PDF o imagen para leer sus partidas"
                  />
                  <button
                    type="button"
                    disabled={isImportingQuote}
                    onClick={() => quoteFileInputRef.current?.click()}
                    className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:bg-slate-700 disabled:cursor-wait disabled:opacity-60"
                  >
                    <span className="flex items-center gap-1.5">
                      <Upload className="h-3.5 w-3.5" />
                      {isImportingQuote ? 'Leyendo archivo…' : 'Leer PDF o foto'}
                    </span>
                  </button>
                  <button
                    onClick={() => setActiveQuote({
                      ...activeQuote,
                      items: [...(activeQuote.items || []), { id: Date.now(), quantity: 1, unit: 'Servicio', description: '', unitPrice: '' }]
                    })}
                    className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-bold"
                  >
                    <Plus className="w-3.5 h-3.5" /> Agregar Partida
                  </button>
                </div>
              </div>

              <p className="text-xs leading-5 text-slate-400">
                {activeQuote.waterproof ? 'Ajusta las partidas del servicio desde el panel de impermeabilización. Puedes añadir detalles manuales aparte, con sus precios confirmados.' : 'Importa una lista desde PDF o foto. Las partidas reconocidas se agregan aquí manteniendo las anteriores; revisa cada descripción e importe antes de guardar.'}
              </p>

              {isImportingQuote && (
                <div role="status" aria-live="polite" className="rounded-xl border border-emerald-500/30 bg-emerald-950/30 px-3 py-2 text-xs text-emerald-200">
                  {quoteImportProgress}
                </div>
              )}

              {quoteImportError && (
                <div role="alert" className="rounded-xl border border-rose-900 bg-rose-950/50 px-3 py-2 text-xs text-rose-300">
                  {quoteImportError}
                </div>
              )}

              {(activeQuote.items || []).filter(item => !item.waterproofManaged).map((item) => (
                <div key={item.id} className="cotiq-item-row grid grid-cols-12 gap-2 bg-slate-950 p-2.5 rounded-xl border border-slate-800 items-center">
                  <div className="col-span-2 sm:col-span-1">
                    <input 
                      type="number"
                      aria-label={`Cantidad de ${item.description || 'partida'}`}
                      readOnly={Boolean(item.waterproofManaged)}
                      placeholder="1"
                      value={item.quantity}
                      onChange={(e) => setActiveQuote({
                        ...activeQuote,
                        items: activeQuote.items.map(i => i.id === item.id ? { ...i, quantity: e.target.value } : i)
                      })}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-1.5 text-xs text-center text-slate-100 focus:outline-none"
                    />
                  </div>

                  <div className="col-span-3 sm:col-span-2">
                    <select
                      value={item.unit}
                      aria-label={`Unidad de ${item.description || 'partida'}`}
                      disabled={Boolean(item.waterproofManaged)}
                      onChange={(e) => setActiveQuote({
                        ...activeQuote,
                        items: activeQuote.items.map(i => i.id === item.id ? { ...i, unit: e.target.value } : i)
                      })}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-1.5 text-xs text-slate-100 focus:outline-none"
                    >
                      <option value="Servicio">Servicio</option>
                      <option value="Pieza">Pieza</option>
                      <option value="m²">m²</option>
                      <option value="m³">m³</option>
                      <option value="ml">ml</option>
                      <option value="Lote">Lote</option>
                      <option value="L">L</option>
                      <option value="kg">kg</option>
                      <option value="Hora">Hora</option>
                    </select>
                  </div>

                  <div className="col-span-4 sm:col-span-6">
                    <input 
                      type="text"
                      aria-label="Descripción de partida"
                      readOnly={Boolean(item.waterproofManaged)}
                      placeholder="Ej. Suministro y montaje de Minisplit 1.5 Ton"
                      value={item.description}
                      onChange={(e) => setActiveQuote({
                        ...activeQuote,
                        items: activeQuote.items.map(i => i.id === item.id ? { ...i, description: e.target.value } : i)
                      })}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-1.5 text-xs text-slate-100 focus:outline-none"
                    />
                  </div>

                  <div className="col-span-2 sm:col-span-2">
                    <input 
                      type="number"
                      aria-label={`Precio unitario de ${item.description || 'partida'}`}
                      readOnly={Boolean(item.waterproofManaged)}
                      placeholder="$ 0.00"
                      value={item.unitPrice}
                      onChange={(e) => setActiveQuote({
                        ...activeQuote,
                        items: activeQuote.items.map(i => i.id === item.id ? { ...i, unitPrice: e.target.value } : i)
                      })}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-1.5 text-xs text-right text-slate-100 focus:outline-none"
                    />
                  </div>

                  <div className="col-span-1 flex justify-center">
                    {(activeQuote.items || []).length > 1 && (
                      <button 
                        aria-label={`Quitar partida ${item.description || ''}`}
                        disabled={Boolean(item.waterproofManaged)}
                        onClick={() => setActiveQuote({
                          ...activeQuote,
                          items: activeQuote.items.filter(i => i.id !== item.id)
                        })}
                        className="text-slate-500 hover:text-rose-400 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            </section>}

            {/* Firmas Digitales */}
            {editorTool === 'signatures' && <section className="cotiq-signatures">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Firma de Contratista / Emisor</span>
                    <span className="font-semibold text-slate-200">{activeQuote.signatureIssuer ? '✓ Firma Capturada' : 'Sin Firma'}</span>
                  </div>
                  <button 
                    onClick={() => { setEditorTool(null); openSignatureModal('issuer'); }}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1"
                  >
                    <PenTool className="w-3.5 h-3.5" /> Firmar
                  </button>
                </div>

                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex justify-between items-center">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Firma del Cliente</span>
                    <span className="font-semibold text-slate-200">{acceptanceStatus(activeQuote).message}</span>
                  </div>
                  <button 
                    onClick={() => { setEditorTool(null); setViewMode('client_web'); window.scrollTo(0,0); }}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1"
                  >
                    <PenTool className="w-3.5 h-3.5" /> Firmar
                  </button>
                </div>
              </div>
            </section>}

            {/* Resumen */}
            {editorTool === 'financial' && <section className="cotiq-financial">
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-slate-900/30 border border-slate-800 rounded-2xl text-xs">
              <div className="flex flex-wrap items-center gap-4">
                <div>
                  <span className="text-slate-400 block text-[10px]">Anticipo Requerido (%)</span>
                  <input 
                    type="number"
                    aria-label="Anticipo del documento (%)"
                    value={activeQuote.advancePercent}
                    onChange={(e) => setActiveQuote({ ...activeQuote, advancePercent: e.target.value })}
                    className="w-20 bg-slate-950 border border-slate-800 rounded-lg p-1.5 text-xs text-slate-100 focus:outline-none"
                  />
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Descuento (%)</span>
                  <input 
                    type="number"
                    aria-label="Descuento del documento (%)"
                    value={activeQuote.discount || '0'}
                    onChange={(e) => setActiveQuote({ ...activeQuote, discount: e.target.value })}
                    className="w-20 bg-slate-950 border border-slate-800 rounded-lg p-1.5 text-xs text-slate-100 focus:outline-none"
                  />
                </div>
                <div className="flex items-center gap-2 pt-3">
                  {activeQuote.waterproof ? <span>Impuesto configurado: {taxPercent}%</span> : <>
                  <input 
                    type="checkbox"
                    id="ivaToggle"
                    checked={activeQuote.includeIVA}
                    onChange={(e) => setActiveQuote({ ...activeQuote, includeIVA: e.target.checked })}
                    className="rounded border-slate-800 text-slate-100 focus:ring-0"
                  />
                  <label htmlFor="ivaToggle" className="text-slate-300">Incluir IVA (16%)</label>
                  </>}
                </div>
              </div>

              <div className="text-right">
                <span className="text-slate-400 block text-[10px]">Total Final</span>
                <span className="text-lg font-bold text-slate-100 tabular-nums">
                  {totals.invalid ? 'Revisa los importes' : `$${totalVal.toLocaleString('es-MX', {minimumFractionDigits: 2})}`} <span className="text-xs font-normal text-slate-400">MXN</span>
                </span>
              </div>
            </div>

            </section>}
            </EditorToolDialog>}
          </div>
        )}

        {/* ==================== VISTA PORTAL WEB DEL CLIENTE ==================== */}
        {activeTab === 'quotes' && viewMode === 'client_web' && (
          <div className="space-y-4 max-w-2xl mx-auto">
            <div className="flex items-center justify-between bg-slate-900 p-3 rounded-2xl border border-slate-800 text-xs">
              <span className="text-emerald-400 font-bold flex items-center gap-1">
                <ExternalLink className="w-3.5 h-3.5" /> Presentación local del documento
              </span>
              <button
                onClick={() => setViewMode('editor')}
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-xl font-semibold flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Volver al Editor
              </button>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6 text-slate-100 shadow-2xl">
              <p>Presenta el documento completo al cliente antes de solicitar su firma.</p>
              <a href="#client-acceptance" className="cotiq-acceptance-link">Ir a aceptación del cliente</a>
              <CommercialQuoteDocument quote={activeQuote} company={company} quotes={visibleQuotes} qrUrl={qrUrl} />
              <div className="space-y-3 pt-2">
                <section id="client-acceptance" className="cotiq-client-acceptance" aria-label="Aceptación del cliente">
                  <h2>Aceptación del cliente</h2>
                  <p>{acceptanceStatus(activeQuote).message}</p>
                  {acceptanceStatus(activeQuote).kind==='accepted' && <p>{activeQuote.clientAcceptance.consentText}</p>}
                  {activeQuote.acceptanceHistory?.length>0 && <details><summary>Aceptaciones anteriores ({activeQuote.acceptanceHistory.length})</summary><p>Referencias históricas; no aceptan condiciones posteriores.</p>{activeQuote.acceptanceHistory.map((record,index)=><p key={index}>{record.acceptedAt} · SHA-256: {record.sha256}</p>)}</details>}
                  {activeQuote.waterproof?.preliminary && <p>Estimación preliminar: la firma no confirma un precio definitivo ni sustituye la inspección.</p>}
                  {!canAcceptDocument(activeQuote,visibleQuotes) && <p>{!account ? 'Inicia sesión y guarda esta cotización para habilitar la firma digital del cliente.' : (!String(activeQuote.clientName || '').trim() ? 'Agrega el nombre del cliente y guarda el documento para habilitar la firma.' : (waterproofIssue(activeQuote) || quoteTotals(activeQuote).invalid || 'Guarda esta versión actualizada para habilitar la firma del cliente.'))}</p>}
                  <button type="button" disabled={!canAcceptDocument(activeQuote,visibleQuotes)} onClick={()=>openSignatureModal('client')}>{acceptanceStatus(activeQuote).kind==='accepted'?'Firmar de nuevo esta versión':'El cliente desea revisar y firmar'}</button>
                  <p>El cliente realiza personalmente la firma y confirma su consentimiento. Evidencia local; no se verifica su identidad.</p>
                </section>
              </div>
            </div>
          </div>
        )}

        {/* ==================== VISTA PREVIA PDF A4 ==================== */}
        {activeTab === 'quotes' && viewMode === 'preview' && (
          <div className="space-y-4">
            
            <div className="cotiq-document-toolbar print:hidden">
              <span>Documento A4 · revisa los datos antes de enviarlo</span>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setViewMode('editor')}
                  className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl transition-colors flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Volver al Editor
                </button>
                <button
                  onClick={handleDownloadPDF}
                  disabled={isExportingPdf}
                  className="cotiq-primary px-3.5 py-1.5 bg-slate-100 hover:bg-white text-slate-950 font-bold rounded-xl transition-colors flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" /> {isExportingPdf ? 'Generando PDF…' : 'Guardar PDF'}
                </button>
                <button
                  onClick={handleWhatsApp}
                  className="cotiq-secondary px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold rounded-xl transition-colors flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" /> Enviar por WhatsApp
                </button>
                {(documentWorkflowStatus(activeQuote) === 'Aprobado' || activeQuote.warrantyPolicy) && (<button
                  type="button"
                  onClick={() => setEditorTool('warranty')}
                  className="px-3.5 py-1.5 bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-500/40 font-bold rounded-xl transition-colors flex items-center gap-1.5"
                >
                  <Award className="w-3.5 h-3.5" /> Póliza de Garantía
                </button>)}
              </div>
            </div>

            <CommercialQuoteDocument quote={activeQuote} company={company} quotes={visibleQuotes} qrUrl={qrUrl} />
          </div>
        )}

        {activeTab === 'quotes' && editorTool === 'warranty' && (
          <EditorToolDialog
            key="warranty-modal"
            title="Póliza de Garantía Digital Post-Obra"
            description="Genera el certificado oficial de entrega y garantía hidráulica en PDF A4 para tu cliente."
            onClose={() => setEditorTool(null)}
          >
            <WarrantyPolicyModal
              quote={activeQuote}
              company={company}
              onNotify={notify}
              onSaveWarranty={(updatedQuote) => {
                setActiveQuote(updatedQuote);
                const nextQuotes = quotes.some((item) => item.id === updatedQuote.id)
                  ? quotes.map((item) => (item.id === updatedQuote.id ? updatedQuote : item))
                  : [updatedQuote, ...quotes];
                saveQuotesList(nextQuotes);
              }}
            />
          </EditorToolDialog>
        )}

        {/* ==================== PESTAÑA 2: CLIENTES ==================== */}
        {activeTab === 'clients' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between border-b border-slate-800 pb-3 gap-3">
              <div>
                <h1 className="text-base font-bold text-slate-100">Directorio de Clientes</h1>
                <p className="text-xs text-slate-400">Administra tus clientes para cotizaciones en 1 clic.</p>
              </div>
              <button
                onClick={() => setShowClientModal(true)}
                className="bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1 shadow-lg shadow-emerald-500/20"
              >
                <Plus className="w-4 h-4" /> Registrar Cliente
              </button>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input 
                type="text"
                placeholder="Buscar cliente por nombre o contacto..."
                aria-label="Buscar en clientes"
                value={clientSearch}
                onChange={(e) => setClientSearch(e.target.value)}
                className="w-full bg-slate-900/60 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-slate-500"
              />
            </div>

            <div className="cq-client-directory grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredClients.length===0 && <p role="status" className="cotiq-module-empty">{visibleClients.length?'No hay clientes que coincidan con tu búsqueda.':'Tu directorio está listo. Registra un cliente para reutilizar sus datos al cotizar.'}</p>}
              {filteredClients.map((c, idx) => (
                  <div key={c.id ?? `client-card-${idx}`} className="bg-slate-900/60 border border-slate-800 p-4 rounded-2xl flex justify-between items-start">
                    <div className="space-y-1">
                      <p className="font-bold text-sm text-slate-100">{c?.name || 'Sin nombre'}</p>
                      {c?.contact && <p className="text-xs text-slate-300">At'n: {c.contact}</p>}
                      {c?.phone && <p className="text-[11px] text-slate-500 flex items-center gap-1"><Phone className="w-3 h-3" /> {c.phone}</p>}
                      {c?.location && <p className="text-[11px] text-slate-500 flex items-center gap-1"><MapPin className="w-3 h-3" /> {c.location}</p>}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          handleSelectClient(c);
                          setActiveTab('quotes');
                          setViewMode('editor');
                        }}
                        className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs px-2.5 py-1.5 rounded-lg font-semibold"
                      >
                        Cotizar
                      </button>
                      <button
                        aria-label={`Eliminar cliente ${c.name}`}
                        onClick={() => {
                          if(!window.confirm(`¿Eliminar a ${c.name} del directorio? Sus datos en cotizaciones anteriores se conservan.`))return;
                          const updated = (clients || []).filter(x => x.id !== c.id);
                          setClients(updated);
                          localStorage.setItem('cotiq_clients', JSON.stringify(updated));
                          notify('Cliente eliminado');
                        }}
                        className="text-slate-500 hover:text-rose-400 p-1.5"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
            </div>

            {showClientModal && (
              <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <ModalSurface labelledBy="client-modal-title" onClose={()=>setShowClientModal(false)} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h3 id="client-modal-title" className="font-bold text-sm text-slate-100">Registrar Nuevo Cliente</h3>
                    <button aria-label="Cerrar formulario de cliente" onClick={() => setShowClientModal(false)} className="text-slate-400 hover:text-slate-200">
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newClient.name.trim()) return;
                      const created = {
                        id: Date.now(),
                        ownerAccountId: activeAccountId || 'guest',
                        ...newClient
                      };
                      const updated = [created, ...(clients || [])];
                      try {
                        const serialized=JSON.stringify(updated);localStorage.setItem('cotiq_clients',serialized);
                        if(localStorage.getItem('cotiq_clients')!==serialized)throw new Error('Guardado no verificado.');
                      } catch { notify('No se guardó el cliente. Sus datos siguen en el formulario; revisa el espacio disponible.');return; }
                      setClients(updated);
                      setNewClient({ name: '', contact: '', phone: '', email: '', rfc: '', location: '' });
                      setShowClientModal(false);
                      notify('Cliente guardado');
                    }} 
                    className="space-y-3 text-xs"
                  >
                    <div>
                      <label htmlFor="newClient-name" className="text-slate-400 block mb-1">Nombre o Razón Social (*)</label>
                      <input id="newClient-name" name="newClient-name"
                        type="text" 
                        required
                        placeholder="Ej. Juan Pérez / Obras & Mantenimiento"
                        value={newClient.name}
                        onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-100 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1">Contacto Directo</label>
                      <input 
                        type="text" 
                        placeholder="Ej. Arq. Carlos Mendoza"
                        value={newClient.contact}
                        onChange={(e) => setNewClient({ ...newClient, contact: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-100 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="newClient-phone" className="text-slate-400 block mb-1">Teléfono WhatsApp</label>
                      <input id="newClient-phone" name="newClient-phone"
                        type="text" 
                        placeholder="Ej. 4421234567"
                        value={newClient.phone}
                        onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-100 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="newClient-location" className="text-slate-400 block mb-1">Ubicación / Dirección de Trabajo</label>
                      <input id="newClient-location" name="newClient-location"
                        type="text" 
                        placeholder="Ej. Av. Hidalgo 456, Col. Centro, Querétaro, Qro."
                        value={newClient.location}
                        onChange={(e) => setNewClient({ ...newClient, location: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-100 focus:outline-none"
                      />
                    </div>

                    <div className="flex gap-2 pt-2">
                      <button 
                        type="button" 
                        onClick={() => setShowClientModal(false)}
                        className="w-1/2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold py-2.5 rounded-xl"
                      >
                        Cancelar
                      </button>
                      <button 
                        type="submit" 
                        className="w-1/2 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold py-2.5 rounded-xl shadow-lg shadow-emerald-500/20"
                      >
                        Guardar
                      </button>
                    </div>
                  </form>
                </ModalSurface>
              </div>
            )}

          </div>
        )}

        {/* ==================== PESTAÑA 3: CATÁLOGO ==================== */}
        {activeTab === 'catalog' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between border-b border-slate-800 pb-3 gap-3">
              <div>
                <h1 className="text-base font-bold text-slate-100">Catálogo de Conceptos y Precios</h1>
                <p className="text-xs text-slate-400">Organiza tus servicios para cargarlos en 1 clic. Las categorías de archivos se sugieren automáticamente.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {scopedCatalog.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearAccountCatalog}
                    className="bg-rose-950/50 hover:bg-rose-950 text-rose-300 border border-rose-800/60 font-semibold px-3 py-2 rounded-xl text-xs flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Vaciar catálogo
                  </button>
                )}
                <input
                  ref={catalogFileInputRef}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.webp,.bmp,application/pdf,image/jpeg,image/png,image/webp,image/bmp"
                  onChange={handleCatalogFileChange}
                  className="hidden"
                  aria-label="Seleccionar lista de conceptos en PDF o imagen"
                />
                <button
                  type="button"
                  disabled={isImportingCatalog}
                  onClick={() => catalogFileInputRef.current?.click()}
                  className="bg-slate-800 hover:bg-slate-700 disabled:cursor-wait disabled:opacity-60 text-slate-200 font-semibold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5"
                >
                  <Upload className="w-4 h-4" /> {isImportingCatalog ? 'Leyendo archivo…' : 'Importar PDF o foto'}
                </button>
                <button
                  onClick={() => setShowCatalogModal(true)}
                  className="bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1 shadow-lg shadow-emerald-500/20"
                >
                  <Plus className="w-4 h-4" /> Agregar Concepto
                </button>
              </div>
            </div>

            <WaterproofLibrary catalog={scopedCatalog} onSave={handleSaveTemplate} />
            <p className="text-xs text-slate-400">
              La lectura de PDF o foto requiere la integración externa configurada. Revisa los conceptos y precios; importarlos no los convierte en tarifas confirmadas.
            </p>

            {isImportingCatalog && (
              <div role="status" aria-live="polite" className="rounded-xl border border-emerald-500/30 bg-emerald-950/30 px-4 py-3 text-xs text-emerald-200">
                {catalogImportProgress}
              </div>
            )}

            {catalogImportError && (
              <div role="alert" className="rounded-xl border border-rose-900 bg-rose-950/50 px-4 py-3 text-xs text-rose-300">
                {catalogImportError}
              </div>
            )}

            {catalogImportCandidates.length > 0 && (
              <section aria-labelledby="catalog-import-title" className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 id="catalog-import-title" className="text-sm font-bold text-slate-100">Revisa los conceptos encontrados</h2>
                    <p className="mt-1 text-xs text-slate-400">Confirma descripciones, precios y categorías. En las fotos, el reconocimiento puede confundir o no detectar algunas cifras.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCatalogImportCandidates([])}
                    className="text-xs font-semibold text-slate-400 hover:text-slate-200"
                  >
                    Descartar todo
                  </button>
                </div>

                <div className="max-h-[26rem] space-y-3 overflow-y-auto pr-1">
                  {catalogImportCandidates.map((item, index) => (
                    <div key={item.draftId} className="grid grid-cols-1 gap-2 rounded-xl border border-slate-800 bg-slate-800/40 p-3 sm:grid-cols-[minmax(0,1fr)_7rem_10rem_7rem_2rem] sm:items-end">
                      <label className="text-[11px] text-slate-400">
                        Concepto
                        <input
                          type="text"
                          value={item.concept}
                          onChange={(event) => setCatalogImportCandidates((current) => current.map((entry, entryIndex) => (
                            entryIndex === index ? { ...entry, concept: event.target.value } : entry
                          )))}
                          className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-xs text-slate-100 focus:border-emerald-500 focus:outline-none"
                        />
                      </label>
                      <label className="text-[11px] text-slate-400">
                        Unidad
                        <select
                          value={item.unit}
                          onChange={(event) => setCatalogImportCandidates((current) => current.map((entry, entryIndex) => (
                            entryIndex === index ? { ...entry, unit: event.target.value } : entry
                          )))}
                          className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-xs text-slate-100 focus:border-emerald-500 focus:outline-none"
                        >
                          {['Servicio', 'Pieza', 'm²', 'm³', 'ml', 'Lote', 'L', 'kg', 'Hora'].map((unit) => (
                            <option key={unit} value={unit}>{unit}</option>
                          ))}
                        </select>
                      </label>
                      <label className="text-[11px] text-slate-400">
                        Categoría sugerida
                        <select
                          value={CATALOG_CATEGORIES.includes(item.category) ? item.category : 'Otros'}
                          onChange={(event) => setCatalogImportCandidates((current) => current.map((entry, entryIndex) => (
                            entryIndex === index ? { ...entry, category: event.target.value } : entry
                          )))}
                          className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-xs text-slate-100 focus:border-emerald-500 focus:outline-none"
                        >
                          {CATALOG_CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
                        </select>
                      </label>
                      <label className="text-[11px] text-slate-400">
                        Precio MXN
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={item.price ?? ''}
                          onChange={(event) => setCatalogImportCandidates((current) => current.map((entry, entryIndex) => (
                            entryIndex === index ? { ...entry, price: event.target.value } : entry
                          )))}
                          className="mt-1 w-full rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-xs text-slate-100 focus:border-emerald-500 focus:outline-none"
                        />
                      </label>
                      <button
                        type="button"
                        aria-label={`Quitar concepto ${index + 1}`}
                        onClick={() => setCatalogImportCandidates((current) => current.filter((_, entryIndex) => entryIndex !== index))}
                        className="justify-self-end rounded-lg p-2 text-slate-500 hover:bg-rose-950/50 hover:text-rose-300 sm:justify-self-center"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={!catalogImportCandidates.some((item) => item.concept.trim())}
                  onClick={saveCatalogImport}
                  className="w-full rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-emerald-950 hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                >
                  Agregar {catalogImportCandidates.filter((item) => item.concept.trim()).length} conceptos al catálogo
                </button>
              </section>
            )}

            <div className="relative w-full">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
              <input 
                type="text"
                placeholder="Buscar concepto o servicio directamente..."
                value={catalogSearch}
                aria-label="Buscar en catálogo"
                onChange={(e) => setCatalogSearch(e.target.value)}
                className="w-full bg-slate-900/60 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-slate-500"
              />
            </div>

            <label className="block max-w-xs text-xs text-slate-400">
              Filtrar por categoría
              <select
                value={catalogCategoryFilter}
                onChange={(event) => setCatalogCategoryFilter(event.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-900/60 px-3 py-2.5 text-xs text-slate-100 focus:border-emerald-500 focus:outline-none"
              >
                <option value="Todas">Todas las categorías</option>
                {CATALOG_CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
              </select>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {visibleCatalog.length===0 && <p role="status" className="cotiq-module-empty">{scopedCatalog.length?'No hay conceptos para estos filtros.':'Configura un servicio habitual arriba o agrega un concepto con su precio confirmado.'}</p>}
              {visibleCatalog.map((cat, idx) => (
                  <div key={cat.id ?? `catalog-card-${idx}`} className="cotiq-catalog-row bg-slate-900/60 border border-slate-800 p-4 rounded-2xl flex justify-between items-center hover:border-slate-700 transition-colors">
                    <div className="space-y-1">
                      <p className="font-bold text-xs text-slate-100">{cat?.concept || 'Sin descripción'}</p>
                      <div className="flex flex-wrap gap-1.5">
                        <span className="bg-slate-800 text-slate-400 px-2 py-0.5 rounded text-[10px] font-mono inline-block">{cat?.unit || 'Servicio'}</span>
                        <span className="bg-emerald-950/40 text-emerald-300 px-2 py-0.5 rounded text-[10px] inline-block">{cat?.category || suggestCatalogCategory(cat?.concept || '')}</span>
                      </div>
                    </div>
                    <div className="text-right flex items-center gap-2">
                      <span className="font-bold text-sm text-emerald-400 tabular-nums">
                        {cat?.price === null || cat?.price === '' || cat?.price === undefined
                          ? 'Sin precio'
                          : `$${Number(cat.price).toLocaleString('es-MX')} MXN`}
                      </span>
                      <button
                        onClick={() => {
                          handleSelectCatalogItem(cat);
                          setActiveTab('quotes');
                          setViewMode('editor');
                        }}
                        className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs px-2.5 py-1.5 rounded-lg font-semibold"
                      >
                        + Usar
                      </button>
                      <button
                        aria-label={`Eliminar concepto ${cat.concept}`}
                        onClick={() => {
                          if(!window.confirm(`¿Eliminar ${cat.concept} del catálogo? Las cotizaciones anteriores conservan sus precios.`))return;
                          const updated = (catalog || []).filter(x => x.id !== cat.id);
                          setCatalog(updated);
                          localStorage.setItem('cotiq_catalog', JSON.stringify(updated));
                          notify('Concepto eliminado');
                        }}
                        className="text-slate-500 hover:text-rose-400 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
            </div>

            {showCatalogModal && (
              <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <ModalSurface labelledBy="catalog-modal-title" onClose={()=>setShowCatalogModal(false)} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h3 id="catalog-modal-title" className="font-bold text-sm text-slate-100">Agregar Concepto al Catálogo</h3>
                    <button aria-label="Cerrar formulario de catálogo" onClick={() => setShowCatalogModal(false)} className="text-slate-400 hover:text-slate-200">
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newCatalogItem.concept.trim()) return;
                      const created = {
                        id: Date.now(),
                        ownerAccountId: activeAccountId || 'guest',
                        concept: newCatalogItem.concept,
                        unit: newCatalogItem.unit,
                        price: Number(newCatalogItem.price) || 0,
                        category: newCatalogItem.category
                      };
                      const updated = [created, ...(catalog || [])];
                      try {
                        const serialized=JSON.stringify(updated);localStorage.setItem('cotiq_catalog',serialized);
                        if(localStorage.getItem('cotiq_catalog')!==serialized)throw new Error('Guardado no verificado.');
                      } catch { notify('No se guardó el concepto. Sus datos siguen en el formulario; revisa el espacio disponible.');return; }
                      setCatalog(updated);
                      setNewCatalogItem({ concept: '', unit: 'Servicio', price: '', category: 'Otros' });
                      setShowCatalogModal(false);
                      notify('Concepto guardado');
                    }} 
                    className="space-y-3 text-xs"
                  >
                    <div>
                      <label htmlFor="catalog-concept" className="text-slate-400 block mb-1">Descripción del Servicio / Material (*)</label>
                      <input 
                        id="catalog-concept"
                        type="text" 
                        required
                        placeholder="Ej. Sellado de puntos críticos…"
                        value={newCatalogItem.concept}
                        onChange={(e) => setNewCatalogItem({ ...newCatalogItem, concept: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-100 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-slate-400 block mb-1">Unidad de Medida</label>
                      <select
                        value={newCatalogItem.unit}
                        onChange={(e) => setNewCatalogItem({ ...newCatalogItem, unit: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-100 focus:outline-none"
                      >
                        <option value="Servicio">Servicio</option>
                        <option value="Pieza">Pieza</option>
                        <option value="m²">m²</option>
                        <option value="m³">m³</option>
                        <option value="ml">ml</option>
                        <option value="Lote">Lote</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-slate-400 block mb-1">Categoría</label>
                      <select
                        value={newCatalogItem.category}
                        onChange={(e) => setNewCatalogItem({ ...newCatalogItem, category: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-100 focus:outline-none"
                      >
                        {CATALOG_CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="catalog-rate" className="text-slate-400 block mb-1">Precio Unitario ($ MXN)</label>
                      <input 
                        id="catalog-rate"
                        type="number" 
                        step="0.01"
                        required
                        placeholder="Ej. 1500"
                        value={newCatalogItem.price}
                        onChange={(e) => setNewCatalogItem({ ...newCatalogItem, price: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-100 focus:outline-none"
                      />
                    </div>

                    <div className="flex gap-2 pt-2">
                      <button 
                        type="button" 
                        onClick={() => setShowCatalogModal(false)}
                        className="w-1/2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold py-2.5 rounded-xl"
                      >
                        Cancelar
                      </button>
                      <button 
                        type="submit" 
                        className="w-1/2 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold py-2.5 rounded-xl shadow-lg shadow-emerald-500/20"
                      >
                        Guardar
                      </button>
                    </div>
                  </form>
                </ModalSurface>
              </div>
            )}

          </div>
        )}

        {/* ==================== PESTAÑA: MI EMPRESA ==================== */}
        {activeTab === 'settings' && (
          <div className="cq-company-profile space-y-4 max-w-2xl mx-auto bg-slate-900/60 border border-slate-800 p-6 rounded-3xl">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h1 className="text-base font-bold text-slate-100">Mi Empresa</h1>
              <details className="cotiq-maintenance"><summary>Datos locales</summary><p>Restablecer borra los datos de este navegador. Conserva una copia antes de continuar.</p>
              <button
                type="button"
                onClick={handleClearAllStorage}
                className="bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs px-3 py-1.5 rounded-xl font-semibold flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Restablecer Memoria
              </button>
              </details>
            </div>

            <section className="cotiq-company-security"><strong>Datos del negocio emisor</strong><p>Tu perfil se reutiliza al preparar documentos. Los cambios se guardan en este navegador.</p>{companySaveState!=='idle' && <p role={companySaveState==='error'?'alert':'status'} className={companySaveState==='error'?'cotiq-save-error':undefined}>{companySaveState==='error'?'Los cambios siguen visibles, pero no se guardaron. Revisa el espacio disponible antes de salir.':'Guardado en este navegador.'}</p>}</section>
            <div className="flex items-center gap-4 bg-slate-950 p-4 rounded-2xl border border-slate-800">
              <div className="w-16 h-16 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-center overflow-hidden">
                {company.logo ? (
                  <img src={company.logo} alt="Logo" className="w-full h-full object-cover" />
                ) : (
                  <ImageIcon className="w-6 h-6 text-slate-600" />
                )}
              </div>
              <div>
                <span className="text-xs font-bold text-slate-200 block">Logotipo de la Empresa</span>
                <p className="text-[11px] text-slate-400 mb-2">Aparecerá en el membrete superior de tus cotizaciones A4.</p>
                <label className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs px-3 py-1.5 rounded-lg font-semibold cursor-pointer inline-flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5" /> Subir Imagen
                  <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                </label>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-950 p-4 rounded-2xl border border-slate-800">
              <div className="flex items-center gap-4">
                <div className="w-24 h-14 bg-white rounded-xl border border-slate-300 flex items-center justify-center overflow-hidden p-1.5">
                  {company.signatureIssuer ? (
                    <img src={company.signatureIssuer} alt="Firma del emisor" className="max-h-full max-w-full object-contain" />
                  ) : (
                    <PenTool className="w-5 h-5 text-slate-400" />
                  )}
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-200 block">Firma del Emisor (Predeterminada)</span>
                  <p className="text-[11px] text-slate-400">Se incluirá automáticamente en la columna izquierda de tus cotizaciones.</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openSignatureModal('issuer')}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs px-3 py-1.5 rounded-lg font-semibold inline-flex items-center gap-1.5"
                >
                  <PenTool className="w-3.5 h-3.5" /> {company.signatureIssuer ? 'Cambiar firma' : 'Capturar firma'}
                </button>
                {company.signatureIssuer && (
                  <button
                    type="button"
                    onClick={() => {
                      saveCompanyData({ ...company, signatureIssuer: '' });
                      setActiveQuote((curr) => ({ ...curr, signatureIssuer: '' }));
                      notify('Firma del emisor eliminada');
                    }}
                    className="text-rose-400 hover:bg-rose-950/50 text-xs px-2.5 py-1.5 rounded-lg font-semibold"
                  >
                    Quitar
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label htmlFor="company-name" className="text-slate-400 block mb-1">Nombre Comercial / Tu Nombre</label>
                <input id="company-name" name="company-name"
                  type="text"
                  value={company.name}
                  onChange={(e) => saveCompanyData({ ...company, name: e.target.value })}
                  placeholder="Ej. Juan Pérez / Obras & Mantenimiento"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-100 focus:outline-none focus:border-slate-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="company-tagline" className="text-slate-400 block mb-1">Especialidad / Giro del Negocio</label>
                  <input id="company-tagline" name="company-tagline"
                    type="text"
                    value={company.tagline}
                    onChange={(e) => saveCompanyData({ ...company, tagline: e.target.value })}
                  placeholder="Ej. Impermeabilización residencial"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-100 focus:outline-none focus:border-slate-500"
                  />
                </div>

                <div>
                  <label htmlFor="company-rfc" className="text-slate-400 block mb-1">RFC / ID Fiscal (Opcional)</label>
                  <input id="company-rfc" name="company-rfc"
                    type="text"
                    value={company.rfc}
                    onChange={(e) => saveCompanyData({ ...company, rfc: e.target.value })}
                    placeholder="Ej. PEJU900101XXX"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-100 focus:outline-none focus:border-slate-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="company-phone" className="text-slate-400 block mb-1">Teléfono WhatsApp</label>
                  <input id="company-phone" name="company-phone"
                    type="text"
                    value={company.phone}
                    onChange={(e) => saveCompanyData({ ...company, phone: e.target.value })}
                    placeholder="Ej. 4421234567"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-100 focus:outline-none focus:border-slate-500"
                  />
                </div>

                <div>
                  <label htmlFor="company-email" className="text-slate-400 block mb-1">Correo Electrónico Oficial</label>
                  <input id="company-email" name="company-email"
                    type="text"
                    value={company.email}
                    onChange={(e) => saveCompanyData({ ...company, email: e.target.value })}
                    placeholder="Ej. contacto@empresa.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-100 focus:outline-none focus:border-slate-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="company-address" className="text-slate-400 block mb-1">Dirección Fiscal / Comercial</label>
                <input id="company-address" name="company-address"
                  type="text"
                  value={company.address}
                  onChange={(e) => saveCompanyData({ ...company, address: e.target.value })}
                  placeholder="Ej. Av. Hidalgo 456, Col. Centro, Querétaro, Qro."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-100 focus:outline-none focus:border-slate-500"
                />
              </div>

              <details className="border-t border-slate-800 pt-3">
                <summary className="text-sm font-semibold">Datos para cobro · opcionales</summary>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div>
                    <label htmlFor="company-bank" className="text-slate-400 block mb-1">Banco</label>
                    <input id="company-bank" name="company-bank"
                      type="text"
                      value={company.bank}
                      onChange={(e) => saveCompanyData({ ...company, bank: e.target.value })}
                      placeholder="Ej. BBVA"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-100 focus:outline-none focus:border-slate-500"
                    />
                  </div>

                  <div>
                    <label htmlFor="company-bankHolder" className="text-slate-400 block mb-1">Titular de Cuenta</label>
                    <input id="company-bankHolder" name="company-bankHolder"
                      type="text"
                      value={company.bankHolder}
                      onChange={(e) => saveCompanyData({ ...company, bankHolder: e.target.value })}
                      placeholder="Ej. Juan Pérez"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-100 focus:outline-none focus:border-slate-500"
                    />
                  </div>

                  <div>
                    <label htmlFor="company-clabe" className="text-slate-400 block mb-1">CLABE Interbancaria</label>
                    <input id="company-clabe" name="company-clabe"
                      type="text"
                      value={company.clabe}
                      onChange={(e) => saveCompanyData({ ...company, clabe: e.target.value })}
                      placeholder="012180000000000000"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-100 focus:outline-none focus:border-slate-500"
                    />
                  </div>
                </div>
              </details>

              <div className="border-t border-slate-800 pt-3">
                <label className="text-slate-400 block mb-1">Condiciones Comerciales y Garantía por Defecto</label>
                <textarea 
                  rows={2}
                  value={company.defaultTerms}
                  onChange={(e) => saveCompanyData({ ...company, defaultTerms: e.target.value })}
                  placeholder="Escribe únicamente las condiciones confirmadas por tu negocio…"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-100 focus:outline-none focus:border-slate-500"
                />
              </div>

            </div>
          </div>
        )}

        {/* ==================== PESTAÑA: LICENCIA ==================== */}
        {activeTab === 'plans' && (
          <div className="space-y-6">
            <div className="text-center max-w-xl mx-auto space-y-2">
              <h1 className="text-xl font-black text-slate-100">Sistema de Licencias Cotia</h1>
              <p className="text-xs text-slate-400">Elige créditos por cotización o una licencia de por vida. La activación se verifica en tu cuenta.</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 max-w-xl mx-auto space-y-3 shadow-2xl">
              <p className="text-[10px] text-slate-400">
                Las licencias y los créditos se activan automáticamente en tu cuenta cuando Mercado Pago confirma el pago. El acceso se verifica desde el servidor.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
              
              <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 space-y-4 relative flex flex-col justify-between hover:border-slate-700 transition-colors">
                <div className="space-y-3">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">USO OCASIONAL</span>
                  <h3 className="text-lg font-bold text-slate-100">Paquete de Créditos</h3>
                  <div className="text-2xl font-black text-slate-100">$149 <span className="text-xs font-normal text-slate-400">MXN / Pago Único</span></div>
                  <ul className="text-xs text-slate-300 space-y-2 pt-2 border-t border-slate-800">
                    <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> 50 Cotizaciones completas</li>
                    <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Sin fecha de vencimiento</li>
                    <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Exportación en PDF A4 y WhatsApp</li>
                    <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Directorio de Clientes</li>
                  </ul>
                </div>
                <button
                  onClick={() => {
                    setSelectedPlanToBuy({ type: 'creditos', price: 149, title: 'Paquete de 50 Créditos Cotia' });
                    setLegalAccepted(false);
                    setShowCheckoutModal(true);
                  }}
                  className="w-full bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-2"
                >
                  <FileText className="w-3.5 h-3.5" /> Activar Paquete 50 Docs
                </button>
              </div>

              <div className="bg-gradient-to-b from-emerald-950/60 to-slate-900 border-2 border-emerald-500 rounded-3xl p-6 space-y-4 relative flex flex-col justify-between shadow-2xl shadow-emerald-500/10">
                <div className="space-y-3">
                  <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">ACCESO DE POR VIDA</span>
                  <h3 className="text-lg font-bold text-slate-100">Licencia Vitalicia Cotia PRO</h3>
                  <div className="text-2xl font-black text-emerald-400">$699 <span className="text-xs font-normal text-slate-400">MXN / Pago Único</span></div>
                  <ul className="text-xs text-slate-200 space-y-2 pt-2 border-t border-emerald-500/20">
                    <li className="flex items-center gap-2 font-semibold"><Check className="w-4 h-4 text-emerald-400" /> Cotizaciones e Historial ILIMITADO</li>
                    <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Gestión de documentos y clientes</li>
                    <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Presentación local para el cliente</li>
                    <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Calculadora Privada de Utilidad</li>
                    <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Anexo Fotográfico y QR SPEI</li>
                  </ul>
                </div>
                <button
                  onClick={() => {
                    setSelectedPlanToBuy({ type: 'vitalicia', price: 699, title: 'Licencia Vitalicia Cotia PRO' });
                    setLegalAccepted(false);
                    setShowCheckoutModal(true);
                  }}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-extrabold py-2.5 rounded-xl text-xs shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2"
                >
                  <Award className="w-4 h-4" /> Adquirir Licencia Vitalicia
                </button>
              </div>

            </div>
          </div>
        )}

        {showAuthModal && (
          <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/80 p-4 backdrop-blur-sm sm:items-center">
            <ModalSurface
              labelledBy="quote-auth-title"
              onClose={() => { if(!isAuthenticating) { setShowAuthModal(false); setResumeReviewAfterAuth(false); } }}
              className="my-auto w-full max-w-md space-y-4 rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <h2 id="quote-auth-title" className="text-lg font-bold text-slate-100">
                    {authMode === 'register' ? 'Crea tu cuenta gratis (3 créditos)' : 'Inicia sesión para continuar'}
                  </h2>
                  <p className="mt-1 text-xs leading-5 text-slate-400">
                    {authMode === 'register'
                      ? 'Regístrate gratis y recibe 3 créditos de bienvenida para guardar tu cotización y emitir su folio definitivo.'
                      : 'Inicia sesión o crea una cuenta gratis con 3 créditos de bienvenida para guardar y emitir tu cotización.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => { setShowAuthModal(false); setResumeReviewAfterAuth(false); }}
                  aria-label="Cerrar inicio de sesión"
                  className="rounded-lg p-1 text-slate-400 transition-colors hover:text-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-400"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleAuthSubmit} className="space-y-3 text-xs">
                <label className="block text-slate-300">
                  Correo electrónico
                  <input
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={254}
                    value={authEmail}
                    onChange={(event) => setAuthEmail(event.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-slate-100 outline-none focus:border-emerald-500"
                  />
                </label>
                <div className="block text-slate-300">
                  <label htmlFor="quote-auth-password" className="block">
                    Contraseña
                  </label>
                  <div className="relative mt-1">
                    <input
                      id="quote-auth-password"
                      type={showAuthPassword ? 'text' : 'password'}
                      autoComplete={authMode === 'register' ? 'new-password' : 'current-password'}
                      minLength={authMode === 'register' ? 12 : undefined}
                      required
                      value={authPassword}
                      onChange={(event) => setAuthPassword(event.target.value)}
                      className="cq-password-input w-full rounded-lg border border-slate-700 bg-slate-950 py-2.5 pl-3 pr-11 text-slate-100 outline-none focus:border-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAuthPassword((prev) => !prev)}
                      aria-label={showAuthPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                      title={showAuthPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                      className="cq-password-toggle absolute inset-y-0 right-0 z-10 flex items-center justify-center px-3 text-slate-500 hover:text-slate-900"
                    >
                      {showAuthPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                {authMode === 'register' && (
                  <label className="flex cursor-pointer items-start gap-2 rounded-xl border border-slate-700 bg-slate-950 p-3 leading-5 text-slate-300">
                    <input
                      type="checkbox"
                      required
                      checked={legalAccepted}
                      onChange={(event) => setLegalAccepted(event.target.checked)}
                      className="mt-1 h-4 w-4 shrink-0 accent-emerald-400"
                    />
                    <span>
                      Confirmo que tengo 18 años o más y acepto los <a className="text-emerald-300 underline underline-offset-2" href="/legal#terminos" target="_blank" rel="noreferrer">Términos</a> y el <a className="text-emerald-300 underline underline-offset-2" href="/legal#privacidad" target="_blank" rel="noreferrer">Aviso de privacidad</a>.
                    </span>
                  </label>
                )}
                {authError && <p role="alert" className="rounded-lg border border-rose-900 bg-rose-950/50 p-3 text-rose-300">{authError}</p>}
                <button
                  type="submit"
                  disabled={isAuthenticating || (authMode === 'register' && !legalAccepted)}
                  className="flex w-full items-center justify-center rounded-xl bg-emerald-500 py-2.5 font-bold text-emerald-950 transition-colors hover:bg-emerald-400 disabled:cursor-wait disabled:opacity-60"
                >
                  {isAuthenticating ? 'Procesando…' : authMode === 'register' ? 'Crear cuenta gratis' : 'Iniciar sesión'}
                </button>
              </form>
              <button
                type="button"
                onClick={() => {
                  setAuthMode(authMode === 'register' ? 'login' : 'register');
                  setAuthError('');
                  setAuthPassword('');
                  setLegalAccepted(false);
                }}
                className="w-full rounded-lg py-2 text-xs text-emerald-300 transition-colors hover:text-emerald-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-400"
              >
                {authMode === 'register' ? '¿Ya tienes cuenta? Inicia sesión' : '¿Aún no tienes cuenta? Regístrate'}
              </button>
            </ModalSurface>
          </div>
        )}

        {/* MODAL CHECKOUT DE PAGO */}
        {showCheckoutModal && selectedPlanToBuy && (
          <div className="fixed inset-0 overflow-y-auto bg-slate-950/80 backdrop-blur-sm z-50 flex items-start sm:items-center justify-center p-4">
            <ModalSurface
              labelledBy="checkout-modal-title"
              onClose={() => { if (!isCheckingOut && !isAuthenticating) { setShowCheckoutModal(false); setLegalAccepted(false); } }}
              className="my-auto max-h-[calc(100dvh-2rem)] overflow-y-auto bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 id="checkout-modal-title" className="font-bold text-sm text-slate-100 flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-emerald-400" /> Adquirir {selectedPlanToBuy.title}
                </h3>
                <button
                  type="button"
                  aria-label="Cerrar ventana de compra"
                  onClick={() => { setShowCheckoutModal(false); setLegalAccepted(false); }}
                  className="text-slate-400 hover:text-slate-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2 text-xs">
                <div className="flex justify-between items-center text-slate-300">
                  <span>Concepto:</span>
                  <span className="font-bold text-slate-100">{selectedPlanToBuy.title}</span>
                </div>
                <div className="flex justify-between items-center text-slate-300">
                  <span>Monto Total:</span>
                  <span className="text-base font-black text-emerald-400">${selectedPlanToBuy.price} MXN (Pago Único)</span>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-700 bg-slate-950 p-3 leading-5 text-slate-200">
                  <input
                    id="checkout-legal-acceptance"
                    type="checkbox"
                    checked={legalAccepted}
                    onChange={(event) => setLegalAccepted(event.target.checked)}
                    className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-emerald-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
                  />
                  <span>
                    Confirmo que tengo 18 años o más y acepto los <a className="text-emerald-300 underline underline-offset-2" href="/legal#terminos" target="_blank" rel="noreferrer">Términos</a>. He leído el <a className="text-emerald-300 underline underline-offset-2" href="/legal#privacidad" target="_blank" rel="noreferrer">Aviso de privacidad</a>.
                  </span>
                </label>
                {!legalAccepted && (
                  <p className="text-[11px] font-medium text-emerald-300">
                    Marca la casilla para habilitar la compra.
                  </p>
                )}
                {!account ? (
                  isCheckingSession ? (
                    <p className="text-slate-400 py-3">Comprobando tu sesión...</p>
                  ) : (
                    <form onSubmit={handleAuthSubmit} className="space-y-3">
                      <p className="text-slate-400 text-[11px]">
                        {authMode === 'register'
                          ? 'Crea una cuenta para asociar tu compra.'
                          : 'Inicia sesión para asociar tu compra a tu cuenta.'}
                      </p>
                      <label className="block text-slate-300">
                        Correo electrónico
                        <input
                          type="email"
                          autoComplete="email"
                          required
                          value={authEmail}
                          onChange={(event) => setAuthEmail(event.target.value)}
                          className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 outline-none focus:border-emerald-500"
                        />
                      </label>
                      <div className="block text-slate-300">
                        <label htmlFor="quote-auth-password" className="block">
                          Contraseña
                        </label>
                        <div className="relative mt-1">
                          <input
                            id="quote-auth-password"
                            type={showAuthPassword ? 'text' : 'password'}
                            autoComplete={authMode === 'register' ? 'new-password' : 'current-password'}
                            minLength={authMode === 'register' ? 12 : undefined}
                            required
                            value={authPassword}
                            onChange={(event) => setAuthPassword(event.target.value)}
                            className="cq-password-input w-full rounded-lg border border-slate-700 bg-slate-950 py-2.5 pl-3 pr-11 text-slate-100 outline-none focus:border-emerald-500"
                          />
                          <button
                            type="button"
                            onClick={() => setShowAuthPassword((prev) => !prev)}
                            aria-label={showAuthPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                            title={showAuthPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                            className="cq-password-toggle absolute inset-y-0 right-0 z-10 flex items-center justify-center px-3 text-slate-500 hover:text-slate-900"
                          >
                            {showAuthPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>
                      {authError && <p role="alert" className="text-rose-400">{authError}</p>}
                      <button
                        type="submit"
                        disabled={isAuthenticating || (authMode === 'register' && !legalAccepted)}
                        className="w-full rounded-xl bg-emerald-500 py-3 text-xs font-extrabold text-emerald-950 transition-colors hover:bg-emerald-400 disabled:cursor-wait disabled:opacity-60"
                      >
                        {isAuthenticating
                          ? 'Validando cuenta...'
                          : authMode === 'register'
                            ? 'Crear cuenta'
                            : 'Iniciar sesión'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode(authMode === 'register' ? 'login' : 'register');
                          setAuthError('');
                        }}
                        className="w-full py-2 text-slate-400 transition-colors hover:text-slate-200"
                      >
                        {authMode === 'register'
                          ? '¿Ya tienes cuenta? Inicia sesión'
                          : '¿Aún no tienes cuenta? Crear cuenta'}
                      </button>
                    </form>
                  )
                ) : (
                  <>
                    <p className="text-slate-400 text-[11px]">
                      Pagar como <span className="text-slate-200">{account.email}</span>
                    </p>
                    <button
                      onClick={handleMercadoPagoPayment}
                      disabled={isCheckingOut || !legalAccepted}
                      className="w-full p-3 bg-slate-950 border border-slate-800 hover:border-emerald-500 rounded-xl text-slate-200 font-medium text-left flex flex-col gap-1 transition-all disabled:cursor-wait disabled:opacity-60"
                    >
                      <CreditCard className="w-4 h-4 text-emerald-400" />
                      <span className="font-bold text-xs">Tarjeta / SPEI</span>
                      <span className="text-[9px] text-slate-500">
                        {isCheckingOut ? 'Conectando con Mercado Pago...' : 'Checkout Mercado Pago'}
                      </span>
                    </button>
                  </>
                )}
                {checkoutError && <p role="alert" className="text-rose-400">{checkoutError}</p>}
              </div>
            </ModalSurface>
          </div>
        )}

        {showSignatureModal && <QuoteSignature quote={activeQuote} target={signatureTarget} onCancel={()=>setShowSignatureModal(false)} onConfirm={confirmSignature} />}

      </main>
          <footer className="print:hidden mx-auto flex max-w-5xl flex-wrap justify-center gap-x-5 gap-y-2 border-t border-slate-800 px-4 py-6 text-xs text-slate-400">
        <a className="hover:text-emerald-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-400" href="/legal#terminos">Términos</a>
        <a className="hover:text-emerald-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-400" href="/legal#privacidad">Privacidad</a>
        <a className="hover:text-emerald-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-400" href="/legal#cookies">Cookies y almacenamiento</a>
        <a className="hover:text-emerald-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-400" href="/legal#compras">Compras y reembolsos</a>
        <a className="hover:text-emerald-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-400" href="mailto:herrera.jchm08@gmail.com">Contacto</a>
      </footer>

        </div>
      </div>
    </div>
  );
}
