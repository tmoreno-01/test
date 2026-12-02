import {readPly,prepareGaussianData} from "/test/local-gaussians.js?v=home-smooth-3";
self.onmessage=async ({data:{file,limit,cleanup}})=>{
  try{
    const prepared=prepareGaussianData(await readPly(file,limit,cleanup),1,1);
    self.postMessage({ok:true,prepared},[prepared.a.buffer,prepared.b.buffer,prepared.c.buffer,prepared.d.buffer]);
  }catch(error){self.postMessage({ok:false,error:String(error?.message||error)});}
};
