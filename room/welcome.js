// Draw the personalized pre-login UI directly on the 1024 x 768 CRT canvas.
// The live desktop takes over the glass when the camera reaches it.
export function drawWelcome(g) {
  g.save();
  g.textAlign = 'left';
  const panel = (x,y,w,h,c) => { g.fillStyle=c; g.fillRect(x,y,w,h); };
  const label = (text,x,y,size,color='#111',bold=false) => {
    g.font = (bold ? 'bold ' : '') + size + 'px Tahoma, Verdana, sans-serif';
    g.fillStyle=color; g.fillText(text,x,y);
  };
  panel(674,150,92,25,'#2f62bc');
  label('My GitHub',680,169,16,'white');
  panel(241,219,185,24,'#0850cd');
  label('Welcome to Viraaj’s Room',244,237,13,'#fff',true);
  panel(279,255,513,110,'#eeebd9');
  label('Hi, I’m Viraaj. I build AI agents in Bengaluru.',290,282,16);
  label('Want to explore the code?',290,304,16);
  label('Viraaj Deshmukh',290,332,12,'#534f48',true);
  label('AI Engineer · Agentic AI · Advanced RAG',290,348,12,'#534f48');
  panel(550,373,101,17,'#f5f4ee');
  label('Open GitHub',564,387,12);
  panel(620,662,227,45,'#ffffe1');
  label('Welcome to Viraaj’s Room',622,679,11,'#111',true);
  label('Double-click My GitHub to see the code.',622,700,11);
  panel(159,735,181,22,'#245cc4');
  label('Welcome to Viraaj’s Room',162,751,11,'#fff');
  g.restore();
}
