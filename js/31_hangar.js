setInterval(()=>{const h=document.getElementById('hangar');document.body.classList.toggle('lista',!!h&&h.style.display==='flex');
const m=document.getElementById('map'),v=m&&m.classList.contains('big');for(const b of document.querySelectorAll('button[aria-label$=" radar"]'))b.style.display=v?'':'none'},100)
