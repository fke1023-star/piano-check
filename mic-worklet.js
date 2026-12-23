registerProcessor('mic',class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(4096);this.i=0}
process(ins){const c=ins[0][0];if(c)for(const v of c){this.b[this.i++]=v;if(this.i===4096){this.port.postMessage(this.b.slice());this.i=0}}return true}});
