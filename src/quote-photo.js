export function prepareQuotePhoto(file) {
  return new Promise((resolve,reject)=>{
    if(!file.type.startsWith('image/')){reject(new Error('El archivo no es una imagen.'));return;}
    const reader=new FileReader();
    reader.onerror=()=>reject(new Error('No se pudo leer el archivo.'));
    reader.onload=event=>{
      const image=new Image();
      image.onerror=()=>reject(new Error('No se pudo decodificar la imagen.'));
      image.onload=()=>{
        try{
          if(!image.width || !image.height)throw new Error('Imagen sin dimensiones.');
          const scale=Math.min(1,1200/Math.max(image.width,image.height));
          const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));
          canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
          resolve(canvas.toDataURL('image/jpeg',0.72));
        }catch(error){reject(error);}
      };
      image.src=event.target.result;
    };
    reader.readAsDataURL(file);
  });
}
