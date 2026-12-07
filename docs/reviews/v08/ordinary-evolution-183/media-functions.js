function readOriginalImage(file) {
 return new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.onerror=()=>reject(new Error('read'));
  reader.onload=()=>{const image=new Image();image.onerror=()=>reject(new Error('image'));image.onload=()=>resolve({id:crypto.randomUUID(),name:file.name,type:file.type,size:file.size,lastModified:file.lastModified,width:image.naturalWidth,height:image.naturalHeight,dataURL:reader.result});image.src=reader.result;};
  reader.readAsDataURL(file);
 });
}
function validOriginalImage(image) {
 return image&&typeof image.id==='string'&&typeof image.name==='string'&&typeof image.type==='string'&&Number.isFinite(image.size)&&Number.isFinite(image.lastModified)&&image.width>0&&image.height>0&&typeof image.dataURL==='string'&&/^data:image\/[a-z0-9.+-]+;base64,/i.test(image.dataURL);
}
