// Keep the room usable if WebGL 2 or its decoder is unavailable.
try {
  await import('./room.js');
} catch (err) {
  console.error('Unable to initialise the 3D room', err);
  document.querySelector('#loadbar')?.remove();
  const hint = document.querySelector('#hint');
  hint.textContent = '3D is unavailable here. Click to explore my projects.';
  hint.classList.add('on');
  const open = () => location.assign('/portfolio/');
  document.querySelector('#poster').onclick = open;
  document.querySelector('#skip').onclick = open;
  hint.onclick = open;
}
