import {buildTraceTopology} from '../trace-topology.mjs';

// Receives positions and graph identifiers only. No titles or browser metadata.
self.onmessage=({data:{items,positions,salt}})=>{
  self.postMessage(buildTraceTopology(items,(stage,index)=>positions[stage][index],salt));
};
