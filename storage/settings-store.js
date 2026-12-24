export function readGraphics(profiles){let value="high";try{value=localStorage.getItem("ds-graphics")||"high"}catch{}return Object.prototype.hasOwnProperty.call(profiles,value)?value:"high"}
export function saveGraphics(value){try{localStorage.setItem("ds-graphics",value)}catch{}}
