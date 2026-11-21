import React, {useEffect,useRef} from 'react';
import {trapDialogTab} from './dialog-focus.js';

export default function ModalSurface({labelledBy,onClose,className,children}) {
  const surface=useRef(null);
  useEffect(()=>{
    const previous=document.activeElement;
    const previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';
    const candidates=selector=>[...surface.current.querySelectorAll(selector)].find(element=>!element.disabled && element.getClientRects().length);
    const first=(window.matchMedia('(pointer:fine)').matches?candidates('input:not([type=checkbox]),select,textarea'):null) || candidates('button');
    (first || surface.current).focus();
    return ()=>{document.body.style.overflow=previousOverflow;if(previous?.isConnected)previous.focus();};
  },[]);
  return <section ref={surface} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={labelledBy} className={className} onKeyDown={event=>{
    if(event.key==='Escape'){event.stopPropagation();onClose();}
    else trapDialogTab(event);
  }}>{children}</section>;
}
