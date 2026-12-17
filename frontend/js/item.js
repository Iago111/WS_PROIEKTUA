class Item {
  constructor(ApiDatuak) {
    // Kartaren ID denboralditan bereizteko
    const idBase = ApiDatuak.apiId || ApiDatuak._id;
    this.denb = ApiDatuak.denboraldia;
    this.cardId = ApiDatuak.cardId || (this.denb ? `${idBase}-${this.denb}` : idBase);

    // Informazio orokorra
    this.id = idBase;
    this.izena = ApiDatuak.izena;
    this.abizena = ApiDatuak.abizena;
    this.irudia = ApiDatuak.irudia;
    this.adina = ApiDatuak.adina;
    this.nazionalitatea = ApiDatuak.nazionalitatea;

    // Jaiotzaren informazioa
    this.jaiotzeData = ApiDatuak.jaiotzeData;
    this.jaiotzeLekua = ApiDatuak.jaiotzeLekua;
    this.jaiotzeHerrialdea = ApiDatuak.jaiotzeHerrialdea;

    // Ezaugarri fisikoak
    this.altuera = ApiDatuak.altuera;
    this.pisua = ApiDatuak.pisua;
    this.lesionatuta = ApiDatuak.lesionatuta;

    // Taldearen informazioa
    this.taldea = ApiDatuak.taldea;
    this.taldeLogo = ApiDatuak.taldeLogo;

    // Estatistikak (orain MongoDB-tik zuzenean datoz)
    this.posizioa = ApiDatuak.posizioa;
    this.partidak = ApiDatuak.partidak ?? 0;
    this.hamaikakoa = ApiDatuak.hamaikakoa ?? 0;
    this.minutuak = ApiDatuak.minutuak ?? 0;
    this.golak = ApiDatuak.golak ?? 0;
    this.tiroak = ApiDatuak.tiroak ?? 0;
    this.asistentziak = ApiDatuak.asistentziak ?? 0;
    this.txartelHoriak = ApiDatuak.txartelHoriak ?? 0;
    this.txartelGorriak = ApiDatuak.txartelGorriak ?? 0;
    this.paseak = ApiDatuak.paseak ?? 0;
    this.paseGiltzarriak = ApiDatuak.paseGiltzarriak ?? 0;
    this.faltak = ApiDatuak.faltak ?? 0;

    // Gordetako data eta erabiltzailearen datuak
    this.gordetakoData = ApiDatuak.gordetakoData
      ? new Date(ApiDatuak.gordetakoData)
      : new Date();
    this.balorazioa = ApiDatuak.balorazioa || "";
    this.iruzkina = ApiDatuak.iruzkina || "";
  }

  // Bilaketako txartela
  toHTML(balorazioa) {
    return `
      <div class="item-card" data-id="${this.cardId ? this.cardId : this.id}">
        <img src="${this.irudia || ""}" alt="${this.izena}" width="80">
        <h3>${this.izena} ${this.abizena || ""} ${this.denb || ""}</h3>
        <p>${this.taldea || ""}</p>
        <p>${this.adina ? `${this.adina} urte` : ""}</p>
        ${balorazioa ? `<p><strong>Balorazioa:</strong> ${this.balorazioa}/5</p>` : ""}
      </div>
    `;
  }

  // Jokalariaren informazio xehea
  toXehetasunHTML(gordetaDago) {
    return `
      <div class="xehetasunak">
        <h2>${this.izena} ${this.abizena || ""}</h2>

        <img src="${this.irudia || ""}" alt="${this.izena}" width="150">

        <p><strong>ID:</strong> ${this.cardId}</p>
        <p><strong>Adina:</strong> ${this.adina ?? "Ez dago eskuragarri"}</p>
        <p><strong>Nazionalitatea:</strong> ${this.nazionalitatea || "Ez dago eskuragarri"}</p>
        <p><strong>Jaiotze data:</strong> ${this.jaiotzeData || "Ez dago eskuragarri"}</p>
        <p><strong>Jaiotze lekua:</strong> ${this.jaiotzeLekua || "Ez dago eskuragarri"}</p>
        <p><strong>Altuera:</strong> ${this.altuera || "Ez dago eskuragarri"}</p>
        <p><strong>Pisua:</strong> ${this.pisua || "Ez dago eskuragarri"}</p>
        <p><strong>Lesionatuta:</strong> ${this.lesionatuta ? "Bai" : "Ez"}</p>

        <h3>Taldea</h3>
        <img src="${this.taldeLogo || ""}" alt="${this.taldea || ""}" width="60">
        <p>${this.taldea || "Ez dago eskuragarri"}</p>

        <h3>${this.denb} Denboraldiko estatistikak</h3>
          
        <p><strong>Partidak:</strong> ${this.partidak}</p>
        <p><strong>Hasierako hamaikakoa:</strong> ${this.hamaikakoa}</p>
        <p><strong>Minutuak:</strong> ${this.minutuak}</p>
        <p><strong>Posizioa:</strong> ${this.posizioa || "Ez dago eskuragarri"}</p>

        <p><strong>Golak:</strong> ${this.golak}</p>
        <p><strong>Tiroak:</strong> ${this.tiroak}</p>
        <p><strong>Asistentziak:</strong> ${this.asistentziak}</p>

        <p><strong>Txartel horiak:</strong> ${this.txartelHoriak}</p>
        <p><strong>Txartel gorriak:</strong> ${this.txartelGorriak}</p>

        <p><strong>Paseak:</strong> ${this.paseak}</p>
        <p><strong>Pase giltzarriak:</strong> ${this.paseGiltzarriak}</p>
        <p><strong>Partidako faltak:</strong> ${this.faltak}</p>
          
        <label for="nota">Balorazioa (1-5):</label>
        
        ${!gordetaDago ? `<input type="number" id="nota" name="nota" min="1" max="5" required>
          <p></p>` : `<p>${this.balorazioa}/5</p>`}
        
        <label for="iruzkina">IRUZKINA</label><br>
        
        ${!gordetaDago ? `<textarea id="iruzkina" rows="6" cols="50" placeholder="Iruzkina"></textarea>
          <p></p>
          <button type="button" id="gordeBiltegian">Gorde biltegian</button>
          <div id="gorde"></div>` : `<p>${this.iruzkina}</p>`}
      </div>
    `;
  }

  toBildumaKudeatu() {
    const unekoId = this.cardId;
    return `
      <div class="kudeatu" data-id="${unekoId}">
        <h2>${this.izena} ${this.abizena || ""} ${this.denb || ""}</h2>
        <img src="${this.irudia}" alt="${this.izena}">
        <p><strong>Balorazioa:</strong></p>
        <input type="number" id="nota-${unekoId}" min="1" max="5" value="${this.balorazioa}"> 
        <p><strong>Iruzkina:</strong></p>
        <textarea id="iruzkina-${unekoId}" rows="6" cols="50" placeholder="Iruzkina">${this.iruzkina}</textarea>
        <button type="button" id="gorde-${unekoId}">Gorde Aldaketak</button>
        <button type="button" id="ezabatu-${unekoId}">Ezabatu Karta</button>
        <p id="text-${unekoId}"></p>
      </div>
    `;
  }

  // LocalStorage-rako objektua prestatu
  toStorageObject() {
    return {
      cardId: this.cardId,
      denboraldia: this.denb,
      apiId: this.id,
      izena: this.izena,
      abizena: this.abizena,
      irudia: this.irudia,
      adina: this.adina,
      nazionalitatea: this.nazionalitatea,
      jaiotzeData: this.jaiotzeData,
      jaiotzeLekua: this.jaiotzeLekua,
      jaiotzeHerrialdea: this.jaiotzeHerrialdea,
      altuera: this.altuera,
      pisua: this.pisua,
      lesionatuta: this.lesionatuta,
      taldea: this.taldea,
      taldeLogo: this.taldeLogo,
      posizioa: this.posizioa,
      partidak: this.partidak,
      hamaikakoa: this.hamaikakoa,
      minutuak: this.minutuak,
      golak: this.golak,
      tiroak: this.tiroak,
      asistentziak: this.asistentziak,
      txartelHoriak: this.txartelHoriak,
      txartelGorriak: this.txartelGorriak,
      paseak: this.paseak,
      paseGiltzarriak: this.paseGiltzarriak,
      faltak: this.faltak,
      gordetakoData: this.gordetakoData.toISOString(),
      iruzkina: this.iruzkina,
      balorazioa: this.balorazioa
    };
  }

  // LocalStorage-tik objektua berreraiki
  static fromStorageObject(obj) {
    return new Item(obj);
  }
}