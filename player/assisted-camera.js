// One-thumb steering: horizontal joystick turns the view; vertical joystick moves.
export function assistedInput({joyX,joyY,yaw,pitch,dt,manualLook=false}){const step=Math.max(0,Math.min(.1,dt));const turn=Math.abs(joyX)>.12?Math.sign(joyX)*(Math.abs(joyX)-.12)/.88:0;return {yaw:yaw-turn*2.1*step,pitch:manualLook?pitch:pitch*Math.exp(-2.5*step),joyX:0,joyY};}
