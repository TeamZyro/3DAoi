/* Aoi Kingdom — Global error banner
   Split from the original single-file game; load order matters (see index.html).
   Classic script, shared global scope — do not wrap in a module. */
"use strict";
window.addEventListener("error",function(e){
  var b=document.getElementById("errBox");b.style.display="block";
  b.textContent="Oops, something went wrong: "+(e.message||"error")+" — please reload the page.";
});

