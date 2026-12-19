(()=>{ 
    const closeCustomSelects = (except) => {
      document.querySelectorAll('.custom-select.is-open').forEach(wrapper => {
        if (wrapper === except) return;
        wrapper.classList.remove('is-open');
        wrapper.querySelector('.custom-select-button')?.setAttribute('aria-expanded','false');
      });
    };

    document.querySelectorAll('select').forEach((select, index) => {
      if (select.classList.contains('custom-native-select')) return;
      select.classList.add('custom-native-select');

      const wrapper=document.createElement('span');
      wrapper.className='custom-select';
      select.after(wrapper);
      wrapper.append(select);

      const button=document.createElement('button');
      button.type='button';
      button.className='custom-select-button';
      button.setAttribute('aria-haspopup','listbox');
      button.setAttribute('aria-expanded','false');
      const label=select.closest('label');
      select.tabIndex=-1;
      const labelText=label ? [...label.childNodes].find(node => node.nodeType===Node.TEXT_NODE)?.textContent.trim() : '';
      button.setAttribute('aria-label',labelText || 'Scegli');
      if(label){
        label.addEventListener('click',event=>{
          if(event.target.closest('.custom-select-button,.custom-select-menu'))return;
          event.preventDefault();
          button.click();
        });
      }

      const menu=document.createElement('div');
      menu.className='custom-select-menu';
      menu.setAttribute('role','listbox');
      menu.id=`custom-select-menu-${index}`;
      button.setAttribute('aria-controls',menu.id);

      const sync=()=>{
        const selected=select.options[select.selectedIndex];
        button.textContent=selected?.textContent || 'Scegli';
        menu.querySelectorAll('button').forEach(option=>{
          const active=option.dataset.value===select.value;
          option.classList.toggle('is-selected',active);
          option.setAttribute('aria-selected',String(active));
        });
      };

      [...select.options].forEach(option=>{
        const item=document.createElement('button');
        item.type='button';
        item.role='option';
        item.dataset.value=option.value;
        item.textContent=option.textContent;
        item.addEventListener('click',()=>{
          select.value=option.value;
          select.dispatchEvent(new Event('change',{bubbles:true}));
          sync();
          wrapper.classList.remove('is-open');
          button.setAttribute('aria-expanded','false');
          button.focus();
        });
        menu.append(item);
      });

      const close=(restoreFocus=false)=>{
        wrapper.classList.remove('is-open');
        button.setAttribute('aria-expanded','false');
        if(restoreFocus)button.focus();
      };

      button.addEventListener('click',()=>{
        const open=!wrapper.classList.contains('is-open');
        closeCustomSelects(wrapper);
        wrapper.classList.toggle('is-open',open);
        button.setAttribute('aria-expanded',String(open));
        if(open)menu.querySelector('.is-selected')?.focus();
      });
      button.addEventListener('keydown',event=>{
        if(event.key==='ArrowDown'||event.key==='Enter'||event.key===' '){
          event.preventDefault();
          if(!wrapper.classList.contains('is-open'))button.click();
        }
      });
      menu.addEventListener('keydown',event=>{
        const items=[...menu.querySelectorAll('button')];
        const current=items.indexOf(document.activeElement);
        if(event.key==='ArrowDown'){event.preventDefault();items[Math.min(current+1,items.length-1)]?.focus();}
        if(event.key==='ArrowUp'){event.preventDefault();items[Math.max(current-1,0)]?.focus();}
        if(event.key==='Escape')close(true);
      });

      select.addEventListener('change',sync);
      wrapper.append(button,menu);
      sync();
    });

    const dateInput=document.getElementById('giorno');
    if(dateInput){
      const wrapper=document.createElement('span');
      wrapper.className='custom-date';
      dateInput.after(wrapper);
      wrapper.append(dateInput);

      dateInput.classList.add('custom-native-date');
      dateInput.tabIndex=-1;
      const button=document.createElement('button');
      button.type='button';
      button.className='custom-date-button';
      button.setAttribute('aria-haspopup','dialog');
      button.setAttribute('aria-expanded','false');
      button.innerHTML='<span class="custom-date-icon" aria-hidden="true"></span><span class="custom-date-text">Scegli una data</span>';
      const menu=document.createElement('div');
      menu.className='custom-date-menu';
      menu.setAttribute('role','dialog');
      menu.setAttribute('aria-label','Seleziona una data');
      wrapper.append(button,menu);
      const dateLabel=dateInput.closest('label');
      if(dateLabel){
        dateLabel.addEventListener('click',event=>{
          if(event.target.closest('.custom-date-button,.custom-date-menu'))return;
          event.preventDefault();
          button.click();
        });
      }

      const dateText=button.querySelector('.custom-date-text');
      const today=new Date();
      today.setHours(0,0,0,0);
      let visibleMonth=new Date(today.getFullYear(),today.getMonth(),1);

      const dateKey=date=>{
        const y=date.getFullYear();
        const m=String(date.getMonth()+1).padStart(2,'0');
        const d=String(date.getDate()).padStart(2,'0');
        return `${y}-${m}-${d}`;
      };
      const parseDate=value=>{
        if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;
        const [y,m,d]=value.split('-').map(Number);
        return new Date(y,m-1,d);
      };
      const minimumDate=()=>parseDate(dateInput.min)||today;
      const formatDate=date=>date.toLocaleDateString('it-IT',{weekday:'short',day:'numeric',month:'long',year:'numeric'});
      const close=(restoreFocus=false)=>{
        wrapper.classList.remove('is-open');
        button.setAttribute('aria-expanded','false');
        if(restoreFocus)button.focus();
      };
      const render=()=>{
        const min=minimumDate();
        const year=visibleMonth.getFullYear();
        const month=visibleMonth.getMonth();
        const mondayOffset=(new Date(year,month,1).getDay()+6)%7;
        const daysInMonth=new Date(year,month+1,0).getDate();
        const selected=parseDate(dateInput.value);
        const prevMonth=new Date(year,month-1,1);
        const prevDisabled=prevMonth.getFullYear()<min.getFullYear()||(prevMonth.getFullYear()===min.getFullYear()&&prevMonth.getMonth()<min.getMonth());

        menu.innerHTML=`
          <div class="custom-date-header">
            <button type="button" class="custom-date-prev" aria-label="Mese precedente" ${prevDisabled?'disabled':''}>‹</button>
            <div class="custom-date-title">${visibleMonth.toLocaleDateString('it-IT',{month:'long',year:'numeric'})}</div>
            <button type="button" class="custom-date-next" aria-label="Mese successivo">›</button>
          </div>
          <div class="custom-date-week" aria-hidden="true">
            <span>Lun</span><span>Mar</span><span>Mer</span><span>Gio</span><span>Ven</span><span>Sab</span><span>Dom</span>
          </div>
          <div class="custom-date-grid"></div>`;

        menu.querySelector('.custom-date-prev').addEventListener('click',()=>{
          visibleMonth=new Date(year,month-1,1);render();menu.querySelector('.custom-date-prev')?.focus();
        });
        menu.querySelector('.custom-date-next').addEventListener('click',()=>{
          visibleMonth=new Date(year,month+1,1);render();menu.querySelector('.custom-date-next')?.focus();
        });
        const grid=menu.querySelector('.custom-date-grid');
        for(let i=0;i<mondayOffset;i++)grid.append(document.createElement('span'));
        for(let day=1;day<=daysInMonth;day++){
          const date=new Date(year,month,day);
          const dayButton=document.createElement('button');
          dayButton.type='button';
          dayButton.textContent=String(day);
          dayButton.setAttribute('aria-label',formatDate(date));
          if(dateKey(date)===dateKey(today))dayButton.classList.add('is-today');
          if(selected&&dateKey(date)===dateKey(selected))dayButton.classList.add('is-selected');
          if(date<min)dayButton.disabled=true;
          dayButton.addEventListener('click',()=>{
            dateInput.value=dateKey(date);
            dateInput.dispatchEvent(new Event('change',{bubbles:true}));
            dateText.textContent=formatDate(date);
            close(true);
          });
          grid.append(dayButton);
        }
      };

      button.addEventListener('click',()=>{
        closeCustomSelects();
        const open=!wrapper.classList.contains('is-open');
        wrapper.classList.toggle('is-open',open);
        button.setAttribute('aria-expanded',String(open));
        if(open){
          const selected=parseDate(dateInput.value);
          visibleMonth=selected?new Date(selected.getFullYear(),selected.getMonth(),1):new Date(today.getFullYear(),today.getMonth(),1);
          render();
          menu.querySelector('.is-selected,.is-today,.custom-date-next')?.focus();
        }
      });
      menu.addEventListener('keydown',event=>{if(event.key==='Escape')close(true);});
      menu.addEventListener('click',event=>event.stopPropagation());
      dateInput.addEventListener('change',()=>{
        const selected=parseDate(dateInput.value);
        dateText.textContent=selected?formatDate(selected):'Scegli una data';
      });
    }

    document.addEventListener('click',event=>{
      if(!event.target.closest('.custom-select')&&!event.target.closest('.custom-date')){
        closeCustomSelects();
        document.querySelectorAll('.custom-date.is-open').forEach(wrapper=>{
          wrapper.classList.remove('is-open');
          wrapper.querySelector('.custom-date-button')?.setAttribute('aria-expanded','false');
        });
      }
    });

let selectedFrame='',frameKind='vista';
    const stage=document.getElementById('three-stage'),status=document.getElementById('three-status');
    const material=document.getElementById('materiale'),thickness=document.getElementById('spessore'),widthSelect=document.getElementById('larghezza'),shape=document.getElementById('forma'),color=document.getElementById('colore'),brand=document.getElementById('marca');
    const frameAngle=document.getElementById('frame-angle');
    const frameColors={oro:0xb88d48,argento:0x8b9290,nero:0x242b2a,tartarugato:0x76533b,trasparente:0xa7b6aa,indifferente:0x315d52};
    let renderer,scene,camera,frameGroup,yaw=0,dragX=null;
    function createScene(){
      if(!window.THREE){stage.classList.add('no-webgl');status.textContent='Anteprima 3D non disponibile in questo browser.';return;}
      try{
        renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.outputEncoding=THREE.sRGBEncoding;renderer.setClearColor(0x000000,0);stage.appendChild(renderer.domElement);
        scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(34,1,.1,100);camera.position.set(0,0,4.7);
        scene.add(new THREE.HemisphereLight(0xfff8ec,0x65736d,1.35));
        const key=new THREE.DirectionalLight(0xffffff,1.55);key.position.set(-3,4,5);scene.add(key);
        const fill=new THREE.DirectionalLight(0xd7e9ed,.75);fill.position.set(3,1,3);scene.add(fill);
        const rimLight=new THREE.DirectionalLight(0xffd9b8,.7);rimLight.position.set(1,-2,-3);scene.add(rimLight);
        frameGroup=new THREE.Group();scene.add(frameGroup);
        resizeScene();renderer.setAnimationLoop(()=>renderer.render(scene,camera));window.addEventListener('resize',resizeScene);
        renderer.domElement.addEventListener('pointerdown',event=>{dragX=event.clientX;renderer.domElement.setPointerCapture(event.pointerId);stage.classList.add('is-dragging');event.preventDefault();});
        renderer.domElement.addEventListener('pointermove',event=>{if(dragX===null)return;const dx=event.clientX-dragX;dragX=event.clientX;yaw+=dx*.7;applyYaw();});
        const endDrag=()=>{dragX=null;stage.classList.remove('is-dragging');};renderer.domElement.addEventListener('pointerup',endDrag);renderer.domElement.addEventListener('pointercancel',endDrag);
      }catch(error){stage.classList.add('no-webgl');status.textContent='Anteprima 3D non supportata in questo browser.';}
    }
    function resizeScene(){if(!renderer||!camera)return;const width=Math.max(1,stage.clientWidth),height=Math.max(1,stage.clientHeight);renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();}
    function clearFrame(){while(frameGroup.children.length){const object=frameGroup.children[0];frameGroup.remove(object);object.traverse(child=>{if(child.geometry)child.geometry.dispose();if(child.material){if(Array.isArray(child.material))child.material.forEach(m=>m.dispose());else child.material.dispose();}});}}
    function addTube(points,material3d,radius,closed=false){const curve=new THREE.CatmullRomCurve3(points,closed,'centripetal');frameGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve,64,radius,8,closed),material3d));}
    function lensPoints(cx,rx,ry,shapeName,scaleX){const pts=[];for(let i=0;i<64;i++){const t=i/64*Math.PI*2,c=Math.cos(t),s=Math.sin(t);let x,y;if(shapeName==='squadrata'){x=Math.sign(c)*Math.pow(Math.abs(c),.42)*rx;y=Math.sign(s)*Math.pow(Math.abs(s),.42)*ry;}else if(shapeName==='cat-eye'){x=c*rx;y=s*ry+Math.max(0,c)*.14;}else if(shapeName==='aviator'){x=c*rx*(.78+.22*(s+1)/2);y=s*ry;}else{x=c*rx;y=s*ry;}pts.push(new THREE.Vector3(cx+x*scaleX,y,0));}return pts;}
    function addLens(points,tinted){const path=new THREE.Shape();path.moveTo(points[0].x,points[0].y);points.slice(1).forEach(point=>path.lineTo(point.x,point.y));path.closePath();const glass=new THREE.MeshPhysicalMaterial({color:tinted?0x26373c:0xe7f0eb,metalness:tinted?.12:0,roughness:tinted?.18:.13,transparent:true,opacity:tinted?.88:.12,side:THREE.DoubleSide,depthWrite:false});const lens=new THREE.Mesh(new THREE.ShapeGeometry(path,48),glass);lens.position.z=-.004;frameGroup.add(lens);}
    function addDetailSphere(x,y,z,scale,material3d){const mesh=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),material3d);mesh.position.set(x,y,z);mesh.scale.set(scale[0],scale[1],scale[2]);frameGroup.add(mesh);}
    function renderFrame(){
      if(!frameGroup)return;
      clearFrame();
      const metal=material.value==='metallo',acetate=material.value==='acetato',rimBase=thickness.value==='fine'?.012:(thickness.value==='medio'?.024:.041),rim=material.value==='senza'?Math.min(rimBase,.009):rimBase,widthScale=widthSelect.value==='stretta'?.88:(widthSelect.value==='larga'?1.13:1);
      const frameMat=new THREE.MeshStandardMaterial({color:frameColors[color.value]||frameColors.indifferente,metalness:metal?.82:(acetate?.12:.38),roughness:metal?.25:(acetate?.32:.46)});
      const highlightMat=new THREE.MeshStandardMaterial({color:frameColors[color.value]||frameColors.indifferente,metalness:metal?.9:.35,roughness:.2});
      const tinted=frameKind==='sole';
      [-1,1].forEach(side=>{const points=lensPoints(side*.55,.49,.365,shape.value,widthScale);addLens(points,tinted);addTube(points,frameMat,rim,true);if(acetate&&thickness.value!=='fine'){const second=points.map(point=>new THREE.Vector3(point.x,point.y,point.z-.055));addTube(second,highlightMat,rim*.43,true);}});
      addTube([new THREE.Vector3(-.105,.075,.015),new THREE.Vector3(-.065,.13,.025),new THREE.Vector3(0,.15,.035),new THREE.Vector3(.065,.13,.025),new THREE.Vector3(.105,.075,.015)],frameMat,Math.max(.012,rim*.9));
      [-1,1].forEach(side=>{
        addDetailSphere(side*1.025,.015,.015,[.065,.052,.045],highlightMat);
        addTube([new THREE.Vector3(side*1.025,.015,.005),new THREE.Vector3(side*1.18,.015,-.11),new THREE.Vector3(side*1.25,-.005,-.55),new THREE.Vector3(side*1.18,-.07,-.98),new THREE.Vector3(side*1.1,-.12,-1.13)],frameMat,Math.max(.018,rim*.72));
        addTube([new THREE.Vector3(side*.1,-.16,.045),new THREE.Vector3(side*.15,-.21,.08),new THREE.Vector3(side*.2,-.25,.04)],highlightMat,.012);
        addDetailSphere(side*.2,-.255,.045,[.065,.04,.035],new THREE.MeshStandardMaterial({color:metal?0xc6c8c0:0xc2a890,metalness:.25,roughness:.3}));
      });
    }
    function applyYaw(){if(frameGroup)frameGroup.rotation.y=yaw*Math.PI/180;const display=((yaw%360)+360)%360;frameAngle.value=Math.round(display);}
    function updatePreview(){
      stage.dataset.kind=frameKind;
      document.querySelectorAll('[data-kind]').forEach(button=>{
        const active=button.dataset.kind===frameKind;
        button.setAttribute('aria-pressed',String(active));
        button.classList.toggle('is-active',active);
      });
      document.getElementById('preview-description').textContent=['Anteprima montatura 3D',frameKind==='vista'?'da vista':'da sole',brand.value,material.options[material.selectedIndex].text.toLowerCase(),shape.options[shape.selectedIndex].text.toLowerCase(),color.options[color.selectedIndex].text.toLowerCase()].join(' · ');
      status.textContent=frameKind==='sole'?'Anteprima occhiali da sole':'Anteprima occhiali da vista';
      renderFrame();
    }
    function preferenceText(){return `${frameKind==='vista'?'Occhiali da vista':'Occhiali da sole'} · marca ${brand.value} · ${material.options[material.selectedIndex].text} · ${thickness.options[thickness.selectedIndex].text.toLowerCase()} · vestibilità ${widthSelect.value} · forma ${shape.options[shape.selectedIndex].text.toLowerCase()} · colore ${color.options[color.selectedIndex].text.toLowerCase()}`;}
    function clearSavedPreference(){selectedFrame='';const summary=document.getElementById('preference-summary');summary.classList.remove('show');document.getElementById('form-selected').textContent='';document.getElementById('bookModel').value='';}
    [material,thickness,widthSelect,shape,color,brand].forEach(control=>control.addEventListener('change',()=>{clearSavedPreference();updatePreview();}));
    document.querySelectorAll('[data-kind]').forEach(button=>button.addEventListener('click',()=>{frameKind=button.dataset.kind;clearSavedPreference();document.querySelectorAll('[data-kind]').forEach(other=>other.setAttribute('aria-pressed',other===button));updatePreview();}));
    frameAngle.addEventListener('input',()=>{yaw=Number(frameAngle.value);applyYaw();});document.getElementById('reset-view').addEventListener('click',()=>{yaw=0;applyYaw();});
    document.getElementById('save-preference').addEventListener('click',()=>{
      selectedFrame=preferenceText();
      const summary=document.getElementById('preference-summary');
      summary.textContent=`Preferenza aggiunta alla visita: ${selectedFrame}.`;
      summary.classList.add('show');
      document.getElementById('form-selected').textContent=`Montatura richiesta: ${selectedFrame}`;
      const servizio=document.getElementById('servizio');
      servizio.value=frameKind==='vista'?'Consulenza occhiali da vista':'Occhiali da sole';
      servizio.dispatchEvent(new Event('change',{bubbles:true}));
      document.getElementById('bookModel').value=selectedFrame;
      document.getElementById('appuntamento').scrollIntoView({behavior:'smooth'});
      location.hash='appuntamento';
    });

    const lensForm=document.getElementById('lensform');
    if(lensForm){
      lensForm.onsubmit=null;
      lensForm.addEventListener('submit',event=>{
        event.preventDefault();
        if(!lensForm.reportValidity())return;
        const data=new FormData(lensForm);
        const lines=[...data.entries()].filter(([,value])=>String(value).trim()).map(([name,value])=>`${name}: ${value}`);
        document.getElementById('lensout').textContent=lines.join('\n');
      });
    }
    createScene();updatePreview();applyYaw();document.getElementById('year').textContent=new Date().getFullYear();
    const dateField=document.getElementById('giorno'),today=new Date();dateField.min=new Date(today.getTime()-today.getTimezoneOffset()*60000).toISOString().slice(0,10);
    document.getElementById('booking-form').addEventListener('submit',e=>{e.preventDefault();if(!e.currentTarget.reportValidity())return;const data=new FormData(e.currentTarget),subject='Richiesta appuntamento — '+data.get('nome');const body=`Buongiorno Ottica Dal Canto,\n\nvorrei richiedere un appuntamento.\n\nNome: ${data.get('nome')}\nTelefono: ${data.get('telefono')}\nEsigenza: ${data.get('servizio')}\nPreferenza montatura: ${selectedFrame||document.getElementById('bookModel').value||'nessuna indicata'}\nGiorno preferito: ${data.get('giorno')}\nNote: ${data.get('messaggio')||'—'}\n\nResto in attesa di conferma. Grazie.`;const params=new URLSearchParams({view:'cm',fs:'1',to:'otticadalcanto@libero.it',su:subject,body}),gmailUrl='https://mail.google.com/mail/?'+params.toString();document.getElementById('success').style.display='block';const composeWindow=window.open(gmailUrl,'_blank');if(composeWindow){composeWindow.opener=null;}else{window.location.href=`mailto:otticadalcanto@libero.it?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;}});
  })();