export function readGraphics(profiles){let value="high";try{value=localStorage.getItem("ds-graphics")||"high"}catch{}return Object.prototype.hasOwnProperty.call(profiles,value)?value:"high"}
export function saveGraphics(value){try{localStorage.setItem("ds-graphics",value)}catch{}}

export function readControlMode(){try{return localStorage.getItem("ds-controls")==="assisted"?"assisted":"classic"}catch{return "classic"}}
export function saveControlMode(value){try{localStorage.setItem("ds-controls",value==="assisted"?"assisted":"classic")}catch{}}
