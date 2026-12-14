
document.querySelectorAll('.cycloneslider').forEach(function(s){
  var sl=s.querySelectorAll('.cycloneslider-slide'); if(!sl.length) return; var i=0; sl[0].classList.add('on');
  if(sl.length>1) setInterval(function(){ sl[i].classList.remove('on'); i=(i+1)%sl.length; sl[i].classList.add('on'); }, 4000);
});
