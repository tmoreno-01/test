// Capture the actual decoded video, never a substitute gallery image.
export function bindExactVideoPoster(video,onPoster){
  video.crossOrigin='anonymous';
  let captured='',pending='',url='';
  video.addEventListener('loadeddata',()=>{
    const source=video.currentSrc;
    if(!source||source===captured||source===pending||!video.videoWidth||!video.videoHeight)return;
    pending=source;
    try{
      const canvas=document.createElement('canvas');canvas.width=video.videoWidth;canvas.height=video.videoHeight;
      canvas.getContext('2d').drawImage(video,0,0);
      canvas.toBlob(blob=>{
        if(pending===source)pending='';
        if(!blob||video.currentSrc!==source)return;
        const previous=url;url=URL.createObjectURL(blob);captured=source;video.poster=url;onPoster?.(url);
        if(previous)URL.revokeObjectURL(previous);
      },'image/webp',.94);
    }catch(_){pending='';}
  });
}
