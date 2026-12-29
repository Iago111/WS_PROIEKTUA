async function bilatuApi() {
  const jokalariFormularioa = document.getElementById("form-bilatzaile");
  const jokalariInput = document.getElementById("jokalari-bilaketa"); 
  const denboraldiBilaketa = document.getElementById("denboraldi-bilaketa");
  const taldeBilaketa = document.getElementById("talde-bilaketa-jokalaria");
  
  const taldeFormularioa = document.getElementById("form-bilatzaile-taldea");
  const taldeEgoera = document.getElementById("talde-egoera");
  const taldeEmaitzak = document.getElementById("talde-emaitzak-bilaketa");
  const taldeInput = document.getElementById("talde-bilaketa");

  const egoera = document.getElementById("egoera-bilatzen");
  const emaitzak = document.getElementById("emaitzak-bilaketa");
  const jokalariDatuak = document.getElementById("xehetasunak-item"); 
  const ezabatzekoBotoia = document.getElementById("emaitzak-ezabatu");

  const harrituBotoia = document.getElementById("harritu-botoia");
  const harrituEgoera = document.getElementById("harritu-egoera");

  // HISTORIALA KARGATU
  bildumaStorage.eguneratuDatalista('historiala_jokalariak', 'jokalari-historiala');
  bildumaStorage.eguneratuDatalista('historiala_taldeak', 'talde-historiala');

  // JOKALARIAK BILATU
  jokalariFormularioa.addEventListener("submit", async function(e) {
    e.preventDefault();
        
    const jokalaria = jokalariInput.value.trim();
    const denboraldia = denboraldiBilaketa.value;

    if (jokalaria === "" || denboraldia === "") {
      egoera.textContent = "Bete eremu guztiak";
      return;
    }

    if (taldeBilaketa.value === "") {
      egoera.textContent = "Lehenengo talde bat aukeratu";
      return;
    }

    bildumaStorage.gordetakoHistoriala('historiala_jokalariak', jokalaria);
    bildumaStorage.eguneratuDatalista('historiala_jokalariak', 'jokalari-historiala')

    egoera.textContent = "Bilatzen...";
    emaitzak.innerHTML = "";

    
    try {
      const erantzuna = await bildumaStorage.eskatu(`/api/items?izena=${encodeURIComponent(jokalaria)}&denboraldia=${denboraldia}&taldea=${encodeURIComponent(taldeBilaketa.value)}`); //URL berria

      const data = await erantzuna.json();

      if (!data.success) {
        egoera.textContent = "Errorea jokalaria bilatzen";
        console.log(data.error);
        return;
      }

      if (data.data.length===0) {
        egoera.textContent = "Ez da jokalaririk aurkitu";
        return;
      }

      console.log(data);
      
      data.data.map(player => {
        return new Item(player);
      }).forEach(player => {
        emaitzak.insertAdjacentHTML("beforeend", player.toHTML(false));
        const datuak = document.querySelector(`[data-id="${player.cardId}"]`);
        
        datuak.addEventListener("click", function() {
          emaitzak.querySelectorAll(".item-card").forEach(t => t.classList.remove("hautatua"));
          datuak.classList.add("hautatua");
          jokalariDatuak.innerHTML = player.toXehetasunHTML(false);
          
          const gordetzekoBotoia = document.getElementById("gordeBiltegian");
          const balorazioa = document.getElementById("nota");
          const iruzkina = document.getElementById("iruzkina");

          gordetzekoBotoia.addEventListener("click", async function() {
            if(balorazioa.value.trim()==="" || Number(balorazioa.value)>5 || Number(balorazioa.value)<1){
              balorazioa.value="3";
            }
            player.balorazioa = balorazioa.value;
            player.iruzkina = iruzkina.value;
            const gordeTestua=document.getElementById("gorde")
            const gorde =await bildumaStorage.gorde(player);
            if(gorde){
              gordeTestua.innerHTML=`<p>${player.izena} ${player.abizena} gorde da`
            }else{
              gordeTestua.innerHTML="<p>Badago gordeta<p>"
            }
          });
        });
      });

      egoera.textContent = "";

    } catch (error) {
      console.log("error:", error);
      egoera.textContent = "Errore bat gertatu da.";
    }
  });

  // EMAITZAK EZABATU
  ezabatzekoBotoia.addEventListener("click", function() {
    emaitzak.innerHTML = "<p>Bilaketa bat gauzatu emaitzak lortzeko</p>";
    jokalariDatuak.innerHTML="<p>Emaitzetako bat aukeratu, bere xehetasunak bistaratzeko.</p>"
  });

  // TALDEAK BILATU
  taldeFormularioa.addEventListener("submit", async function(e) {
    e.preventDefault();

    const taldea = taldeInput.value.trim();

    if (taldea === "") {
      taldeEgoera.textContent = "Sartu talde baten izena";
      return;
    }

    bildumaStorage.gordetakoHistoriala('historiala_taldeak', taldea);
    bildumaStorage.eguneratuDatalista('historiala_taldeak', 'talde-historiala');

    taldeEgoera.textContent = "Taldea bilatzen...";
    taldeEmaitzak.innerHTML = "";
    console.log(taldea);
    try {
      const erantzuna = await bildumaStorage.eskatu(`/api/items?taldea=${encodeURIComponent(taldea)}`);

      const taldeData = await erantzuna.json();

      if (!taldeData.success) {
        taldeEgoera.textContent = "Errorea taldea bilatzen";
        console.log(taldeData.error);
        return;
      }

      if (taldeData.data.length === 0) {
        taldeEgoera.textContent = "Ez da talderik aurkitu";
        return;
      }

      const taldeak = taldeData.data
        .map(item => ({ izena: item.taldea, logo: item.taldeLogo }))
        .filter((talde, index, arr) =>
          index === arr.findIndex(t => t.izena === talde.izena)
      );

      taldeak.forEach(talde => {
        taldeEmaitzak.insertAdjacentHTML("beforeend", `
          <div class="item-card">
            <img src="${talde.logo || ""}" alt="${talde.izena}">
            <h3>${talde.izena}</h3>
          </div>
        `);
      });

      taldeEmaitzak.querySelectorAll(".item-card").forEach(talde => {
        talde.addEventListener("click", function() {
          const taldeIzena = talde.querySelector("h3").textContent; 
          taldeBilaketa.value = taldeIzena;
          taldeEmaitzak.innerHTML = `<p id="talde-egoera"> ${taldeIzena} aukeratu da</p>`;
        });
      });
    } catch (error) {
      console.log("error:", error);
      taldeEgoera.textContent = "Errore bat gertatu da.";
    }
  });

  //HARRITU NAZAZU

  harrituBotoia.addEventListener("click", async function () {
    harrituEgoera.textContent = `Ausazko jokalaria bilatzen...`;

    try {
      const erantzuna = await bildumaStorage.eskatu(`/api/items`);

      const data = await erantzuna.json();
      if (!data.success) {
        harrituEgoera.textContent = "Errorea jokalaria bilatzen";
        console.log(data.error);
        return;
      }

      if (data.data.length === 0) {
        harrituEgoera.textContent = "Ez dira aurkitu jokalariak";
        return;
      }
      
      const jokalaria = data.data[Math.floor(Math.random() * data.data.length)]

      const player = new Item({
        ...jokalaria,
        balorazioa: "3",
        iruzkina: "Harritu nazazu bidez gehituta"
      });

      emaitzak.innerHTML = player.toHTML(false);
      jokalariDatuak.innerHTML = player.toXehetasunHTML(true);

      const gordeta = await bildumaStorage.gorde(player);
      if (gordeta) {
        harrituEgoera.textContent = `${player.izena} ${player.abizena || ""} (${player.denboraldia || ""}) bilduman gorde da.`;
      } else {
        harrituEgoera.textContent = `${player.izena} ${player.abizena || ""} (${player.denboraldia || ""}) jada bilduman zegoen.`;
      }
    } catch (error) {
      console.error("error", error);
      harrituEgoera.textContent = "Errore bat gertatu da.";
    }
  });
}
