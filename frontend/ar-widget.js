(function () {
  async function showAR(productId, images) {
    let container = document.getElementById("ar-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "ar-container";
      container.style.marginTop = "20px";
      document.body.appendChild(container);
    }

    container.innerHTML = "<p>Ładowanie modelu AR...</p>";

    try {
      //   let res = await fetch(
      //     `http://localhost:3000/getModel?productId=${productId}`
      //   );
      //   let model = await res.json();

      //   if (!model || !model.glbUrl) {
      //     res = await fetch("http://localhost:3000/generateModel", {
      //       method: "POST",
      //       headers: { "Content-Type": "application/json" },
      //       body: JSON.stringify({ productId, images }),
      //     });
      //     model = await res.json();
      //   }

      //   if (!model || !model.glbUrl) {
      //     container.innerHTML = "<p>Nie udało się wygenerować modelu</p>";
      //     return;
      //   }

      const viewer = document.createElement("model-viewer");
      viewer.setAttribute("src", "/frontend/assets/test1.glb");
      viewer.setAttribute("ios-src", "/frontend/assets/test1.usdz");
      viewer.setAttribute("alt", "Podgląd 3D produktu");
      viewer.setAttribute("ar", "");
      viewer.setAttribute("ar-scale", "fixed");
      viewer.setAttribute("camera-controls", "");
      viewer.setAttribute("auto-rotate", "");

      //   if (model.scaleFactor) {
      //     viewer.setAttribute(
      //       "scale",
      //       `${model.scaleFactor} ${model.scaleFactor} ${model.scaleFactor}`
      //     );
      //

      viewer.style.width = "100%";
      viewer.style.height = "500px";

      container.innerHTML = "";
      container.appendChild(viewer);
    } catch (err) {
      console.error("Błąd AR:", err);
      container.innerHTML = "<p>Błąd ładowania AR</p>";
    }
  }

  window.showAR = showAR;
})();
