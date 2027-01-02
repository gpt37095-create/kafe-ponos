// мост между игрой и 3D-домом: до запуска игры
window.K3={p2:0,p3:0,game:false,model:false,on:false,inside:false,
  mix(k){this.p2=k;return Math.min(1,k*.6+this.p3*.4)},
  prog(k){this.p3=k;const a=Math.min(1,this.p2*.6+k*.4),b=document.getElementById('bootBar'),t=document.getElementById('bootPct');if(b&&!this.on){b.style.width=a*100+'%';t.textContent=`Загрузка… ${Math.round(a*100)}%`;}},
  booted(){this.game=true;this.ready()},ready(){if(this.game&&this.model&&!this.on&&this.begin){this.on=true;this.prog(1);this.begin();}}};
