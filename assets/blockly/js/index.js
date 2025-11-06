
  /* ----- wait for Blockly + Python ----- */
  async function waitForBlockly(timeoutMs = 5000){
    const t0 = Date.now();
    while(!(window.__blocklyLoaded && window.Blockly && Blockly.Python)){
      await new Promise(r=>setTimeout(r,50));
      if (Date.now() - t0 > timeoutMs) break;
    }
    return !!(window.__blocklyLoaded && window.Blockly && Blockly.Python);
  }

  async function start(){
    const ok = await waitForBlockly();
    if(!ok){ console.error('Blockly/Python failed to load'); return; }

    /* ----- theme (soft pastel like the image) ----- */
    const Theme = Blockly.Theme.defineTheme('rndmfg', {
      base: Blockly.Themes.Zelos,
      blockStyles: {
        move_blocks:    { colourPrimary:'#81d4ed', colourSecondary:'#5bbfdc', colourTertiary:'#3a8aa0' },
        control_blocks: { colourPrimary:'#ffb56a', colourSecondary:'#ff9e3c', colourTertiary:'#b76914' },
        led_blocks:     { colourPrimary:'#92e08d', colourSecondary:'#66cc63', colourTertiary:'#3e9b3c' }
      },
      categoryStyles: {
        move_cat:{ colour:'#81d4ed' }, control_cat:{ colour:'#ffb56a' }, led_cat:{ colour:'#92e08d' }
      },
      componentStyles: {
        workspaceBackgroundColour:'#e8f4f7',
        toolboxBackgroundColour:'#f7fbfc',
        toolboxForegroundColour:'#334b57',
        flyoutBackgroundColour:'#ffffff',
        flyoutForegroundColour:'#334b57',
        flyoutOpacity:1
      }
    });

    /* ----- blocks (your logic) ----- */
    Blockly.defineBlocksWithJsonArray([
      { type:"do_onoff", message0:"digital write pin %1 %2",
        args0:[ {type:"field_number", name:"PIN", value:2, min:0, max:99},
                {type:"field_dropdown", name:"VAL", options:[["ON","1"],["OFF","0"]]} ],
        style:"move_blocks", previousStatement:null, nextStatement:null
      },
      { type:"do_dc_motor", message0:"DC motor port %1 speed %2 %%",
        args0:[ {type:"field_dropdown", name:"PORT", options:[["M1","M1"],["M2","M2"],["M3","M3"],["M4","M4"]]},
                {type:"field_number", name:"SPEED", value:60, min:-100, max:100} ],
        style:"move_blocks", previousStatement:null, nextStatement:null
      },
      { type:"do_servo", message0:"servo pin %1 angle %2 °",
        args0:[ {type:"field_number", name:"PIN", value:3, min:0, max:99},
                {type:"field_number", name:"ANG", value:90, min:0, max:180} ],
        style:"move_blocks", previousStatement:null, nextStatement:null
      },
      { type:"ctl_delay", message0:"delay %1 ms",
        args0:[ {type:"field_number", name:"MS", value:500, min:0, max:600000} ],
        style:"control_blocks", previousStatement:null, nextStatement:null
      },
      { type:"lp_while", message0:"while %1",
        args0:[ {type:"input_value", name:"COND", check:"Boolean"} ],
        message1:"do %1", args1:[ {type:"input_statement", name:"DO"} ],
        style:"control_blocks", previousStatement:null, nextStatement:null
      },
      { type:"lp_break", message0:"break", style:"control_blocks", previousStatement:null, nextStatement:null },
      { type:"lp_repeat_count", message0:"repeat %1 times",
        args0:[ {type:"field_number", name:"COUNT", value:4, min:0, max:100000} ],
        message1:"do %1", args1:[ {type:"input_statement", name:"DO"} ],
        style:"control_blocks", previousStatement:null, nextStatement:null
      },
      { type:"lp_label", message0:"label %1",
        args0:[ {type:"field_input", name:"NAME", text:"lbl1"} ],
        style:"control_blocks", previousStatement:null, nextStatement:null
      },
      { type:"din_if_else", message0:"if %1",
        args0:[ {type:"input_value", name:"COND", check:"Boolean"} ],
        message1:"do %1", args1:[ {type:"input_statement", name:"DO"} ],
        message2:"else %1", args2:[ {type:"input_statement", name:"ELSE"} ],
        style:"led_blocks", previousStatement:null, nextStatement:null
      },
      { type:"din_ir", message0:"IR sensor pin %1",
        args0:[ {type:"field_number", name:"PIN", value:4, min:0, max:99} ],
        style:"led_blocks", output:"Boolean"
      },
      { type:"din_sound", message0:"Sound sensor pin %1",
        args0:[ {type:"field_number", name:"PIN", value:5, min:0, max:99} ],
        style:"led_blocks", output:"Boolean"
      },
      { type:"din_metal", message0:"Metal sensor pin %1",
        args0:[ {type:"field_number", name:"PIN", value:6, min:0, max:99} ],
        style:"led_blocks", output:"Boolean"
      },
      { type:"din_read", message0:"digital read pin %1",
        args0:[ {type:"field_number", name:"PIN", value:7, min:0, max:99} ],
        style:"led_blocks", output:"Boolean"
      }
    ]);

    /* ----- Python generators (your logic) ----- */
    (function registerPy(){
      const py = Blockly.Python;
      const call = (fq, args) => `${fq}(${args.join(", ")})\n`;
      py['do_onoff'] = b=> call("robot.digital_write", [b.getFieldValue('PIN'), b.getFieldValue('VAL')]);
      py['do_dc_motor'] = b=> call("robot.dc_motor", [`"${b.getFieldValue('PORT')}"`, b.getFieldValue('SPEED')]);
      py['do_servo'] = b=> call("robot.servo_write", [b.getFieldValue('PIN'), b.getFieldValue('ANG')]);
      py['ctl_delay'] = b=> call("robot.delay_ms", [b.getFieldValue('MS')]);
      py['lp_while'] = b=>{
        const cond = py.valueToCode(b, 'COND', py.ORDER_NONE) || 'False';
        const body = py.statementToCode(b, 'DO') || '  pass\n';
        return `while ${cond}:\n${body}`;
      };
      py['lp_break'] = ()=>'break\n';
      py['lp_repeat_count'] = b=>{
        const n = +b.getFieldValue('COUNT') || 0;
        const body = py.statementToCode(b, 'DO') || '  pass\n';
        return `for _ in range(${n}):\n${body}`;
      };
      py['lp_label'] = b=> `# label: ${b.getFieldValue('NAME')||'lbl1'}\n`;
      py['din_if_else'] = b=>{
        const cond = py.valueToCode(b, 'COND', py.ORDER_NONE) || 'False';
        const do_  = py.statementToCode(b, 'DO') || '  pass\n';
        const el_  = py.statementToCode(b, 'ELSE') || '  pass\n';
        return `if ${cond}:\n${do_}else:\n${el_}`;
      };
      py['din_ir']    = b=> [ `robot.ir_detected(${b.getFieldValue('PIN')})`, py.ORDER_ATOMIC ];
      py['din_sound'] = b=> [ `robot.sound_detected(${b.getFieldValue('PIN')})`, py.ORDER_ATOMIC ];
      py['din_metal'] = b=> [ `robot.metal_detected(${b.getFieldValue('PIN')})`, py.ORDER_ATOMIC ];
      py['din_read']  = b=> [ `bool(robot.digital_read(${b.getFieldValue('PIN')}))`, py.ORDER_ATOMIC ];
    })();

    /* ----- workspace ----- */
    const workspace = Blockly.inject('blocklyDiv', {
      toolbox: document.getElementById('toolbox'),
      theme: Theme,
      renderer: 'zelos',
      grid: { spacing: 30, length: 2, colour: '#cfe7ec', snap: true },
      trashcan: true,
      zoom: { controls: true, wheel: true, startScale: 1.0, maxScale: 2.0, minScale: 0.5 },
      move: { scrollbars: true, drag: true, wheel: true }
    });

    /* ----- code generation (writes to panel + DevTools console) ----- */
    const pyOut = document.getElementById('pyOut');
    function updateCode(){
      const code = Blockly.Python.workspaceToCode(workspace);
      pyOut.textContent = code || '# (no blocks yet)';
      console.log('PY >>>\n' + code); // dev console
      // bridge to RN (if used on device)
      try{ window.ReactNativeWebView?.postMessage(JSON.stringify({ type:'py', code })); }catch{}
    }
    workspace.addChangeListener(updateCode);
    updateCode();

    /* ----- top buttons ----- */
    document.getElementById('btnRun').onclick = ()=>{
      const code = Blockly.Python.workspaceToCode(workspace);
      console.log('RUN PY >>>\n' + code);
      alert('Python copied to clipboard & logged'); navigator.clipboard?.writeText(code);
    };
    document.getElementById('btnSave').onclick = ()=>{
      const xml = Blockly.Xml.domToPrettyText(Blockly.Xml.workspaceToDom(workspace));
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([xml], {type:'text/xml'}));
      a.download = 'program.xml'; a.click(); URL.revokeObjectURL(a.href);
    };
    document.getElementById('btnLoad').onclick = async ()=>{
      const [f] = await (window.showOpenFilePicker? await showOpenFilePicker({types:[{description:'XML',accept:{'text/xml':['.xml']}}]}).catch(()=>[]):[]);
      let text = '';
      if(f){ text = await (await f.getFile()).text(); }
      else{
        const inp = document.createElement('input'); inp.type='file'; inp.accept='.xml,text/xml';
        inp.onchange = async e=>{ const file=e.target.files[0]; const t=await file.text(); loadXml(t); }; inp.click(); return;
      }
      loadXml(text);
    };
    function loadXml(text){
      if(!text) return;
      workspace.clear();
      Blockly.Xml.domToWorkspace(Blockly.utils.xml.textToDom(text), workspace);
    }
    document.getElementById('btnClear').onclick = ()=>{ workspace.clear(); updateCode(); };

    /* ----- optional seed to reflect the image story ----- */
    const demo = `
<xml xmlns="https://developers.google.com/blockly/xml">
  <block type="lp_label" x="40" y="40"><field name="NAME">when Start Button clicked</field>
    <next>
      <block type="do_dc_motor"><field name="PORT">M1</field><field name="SPEED">50</field>
        <next>
          <block type="lp_repeat_count"><field name="COUNT">4</field>
            <statement name="DO">
              <block type="din_if_else">
                <value name="COND">
                  <block type="logic_compare"><field name="OP">LT</field>
                    <value name="A"><block type="math_number"><field name="NUM">8</field></block></value>
                    <value name="B"><block type="math_number"><field name="NUM">10</field></block></value>
                  </block>
                </value>
                <statement name="DO"><block type="do_dc_motor"><field name="PORT">M1</field><field name="SPEED">30</field></block></statement>
                <statement name="ELSE"><block type="ctl_delay"><field name="MS">200</field></block></statement>
              </block>
            </statement>
          </block>
        </next>
      </block>
    </next>
  </block>
</xml>`;
    Blockly.Xml.domToWorkspace(Blockly.utils.xml.textToDom(demo), workspace);
  }

  window.addEventListener('load', start);
  