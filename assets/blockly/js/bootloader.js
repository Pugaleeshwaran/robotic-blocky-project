
  (function loadBlockly() {
    function add(src, next) {
      var s = document.createElement('script');
      s.src = src;
      s.defer = false; s.async = false;   // preserve order
      s.onload = next || null;
      document.head.appendChild(s);
    }
    var isMetroDev =
      location.origin.includes(':8081') ||
      location.href.includes('/assets/?unstable_path=');

    if (isMetroDev) {
      add('https://unpkg.com/blockly@10.4.3/blockly_compressed.js', function(){
        add('https://unpkg.com/blockly@10.4.3/blocks_compressed.js', function(){
          add('https://unpkg.com/blockly@10.4.3/python_compressed.js', function(){
            window.__blocklyLoaded = true;
          });
        });
      });
    } else {
      add('../vendor/blockly_compressed.bundle', function(){
        add('../vendor/blocks_compressed.bundle', function(){
          add('../vendor/python_compressed.bundle', function(){
            window.__blocklyLoaded = true;
          });
        });
      });
    }
  })();