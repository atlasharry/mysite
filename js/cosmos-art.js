/* Celestial plates are generated once in tools/build_cosmos_art.cjs. Decode
   locally and asynchronously so entering the story never computes a texture. */
(function(){
  "use strict";
  var script = document.currentScript;
  var base = new URL("../assets/cosmos/", script.src);
  var images = {}, variants = {};

  function image(name){
    if(images[name]) return images[name];
    var pending = new Promise(function(resolve, reject){
      var img = new Image();
      img.decoding = "async";
      img.onload = function(){
        var decoded = typeof img.decode === "function" ? img.decode() : Promise.resolve();
        decoded.then(function(){
          /* Some engines defer an HTMLImageElement's canvas-specific decode
             until the first draw. A ready bitmap keeps that work off the
             animation callback; older engines can use the decoded image. */
          if(typeof createImageBitmap === "function"){
            return createImageBitmap(img).catch(function(){ return img; });
          }
          return img;
        }).then(resolve, reject);
      };
      img.onerror = function(){ reject(new Error("Unable to load cosmos texture: " + name)); };
      img.src = new URL(name + ".webp", base).href;
    });
    images[name] = pending.catch(function(error){ delete images[name]; throw error; });
    return images[name];
  }

  window.CosmosArt = {
    load: function(options){
      var key = options && options.compact ? "compact" : "full";
      if(!variants[key]){
        variants[key] = Promise.all([image("galaxy-" + key), image("sun"), image("halo")])
          .then(function(plates){ return { galaxy: plates[0], sun: plates[1], halo: plates[2] }; })
          .catch(function(error){ delete variants[key]; throw error; });
      }
      return variants[key];
    }
  };
})();
