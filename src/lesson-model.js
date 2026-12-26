export function evaluateModel(model,x){
 const {scale,exponent,offset}=model;
 switch(exponent){
  case -1:return scale/Math.sqrt(1+x*x);
  case -2:return scale*(1-Math.exp(-x));
  case -3:return scale*x/(1+x);
  case -4:return scale/Math.cos(x*Math.PI/180);
  case -5:return scale*Math.exp(-x);
  case -6:return scale/(offset-x);
  case -7:return scale/x;
  case -8:return scale/2**x;
  case -9:return Math.exp(scale*(1/offset-1/x));
  case -10:return Math.exp(scale*x);
  case -11:return 100*(1-scale/x);
  case -12:return scale*x*(x-1);
  default:return scale*x**exponent+offset;
 }
}
