const BILDUMA_GAKOA = 'bilduma';

class bildumaStorage {
  static async denakLortu(aukerak={}) {
    const params = new URLSearchParams();
    if(aukerak.q!==undefined){
      params.set('q', aukerak.q)
    }
    if(aukerak.ordena!==undefined){
      params.set('ordena', aukerak.ordena)
    }
    if(aukerak.dir!==undefined){
      params.set('dir', aukerak.dir)
    }
    const katea = params.toString()
    const json = await this.eskatu(`/api/bilduma?${katea}`)
    const bilduma = await json.json()

    return bilduma.success ? bilduma.data.filter(ui => ui.item) : []
  }

  static async gorde(item) {
    const json = await this.eskatu('/api/bilduma', {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=UTF-8" },
      body: JSON.stringify(item.toStorageObject())
    });
    const erantzuna = await json.json()
    return erantzuna.success === true
  }

  static async itemBezalaLortu(aukerak={}) {
    const bilduma = await bildumaStorage.denakLortu(aukerak)
    return bilduma.map(item=>Item.fromStorageObject(item))
  }

  static async ezabatu(id) {
    await this.eskatu(`/api/bilduma/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      }
    })
  }

  static async eguneratu(id, balorazioa, iruzkina){
    await this.eskatu(`/api/bilduma/${id}`, {
      method: 'PATCH', // Método HTTP en mayúsculas
      headers: {
        'Content-Type': 'application/json', // Indica que envías JSON
      },
      body: JSON.stringify({balorazioa: balorazioa, iruzkina:iruzkina}) 
    })
  }

  static async hustu() {
    await this.eskatu(`/api/bilduma/`, {method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      }});
  }

  // metodoa: GET (egoera), POST (esteka sortu), DELETE (desaktibatu)
  static async partekatu(metodoa = 'GET') {
    const erantzuna = await this.eskatu('/api/partekatu', { method: metodoa });
    const json = await erantzuna.json();
    if (!json.success) throw new Error(json.error.message);
    return json.data.id;
  }

  static lortuHistoriala(gakoa) {
    const historiala = localStorage.getItem(gakoa);
    if(historiala) {
      return JSON.parse(historiala);
    } else{
      return [];
    }
  }

  static gordetakoHistoriala(gakoa, balioa) {
    if (!balioa || balioa.trim() === "") return;
    let historiala = bildumaStorage.lortuHistoriala(gakoa);

    //ez errepikatzeko
    historiala = historiala.filter(item => item.balioa != balioa);
    historiala.unshift({ balioa: balioa, data: new Date().toISOString() });

    if(historiala.length > 10) {
      historiala.pop();
    }

    localStorage.setItem(gakoa, JSON.stringify(historiala));
  }

  static eguneratuDatalista(gakoa, datalistID) {
    const datalist = document.getElementById(datalistID);
    if(!datalist) return;
    const historiala = bildumaStorage.lortuHistoriala(gakoa);
    datalist.innerHTML = historiala.map(item => `<option value="${item.balioa}">${new Date(item.data).toLocaleDateString()}</option>`).join("");
  }

    static async eskatu(url, aukerak = {}) {
    const erantzuna = await fetch(url, aukerak);
    if (erantzuna.status === 401) {
      window.location.href = '/login';
      throw new Error('Saioa iraungi da');
    }
    return erantzuna;
  }

}
