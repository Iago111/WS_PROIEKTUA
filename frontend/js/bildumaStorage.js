const BILDUMA_GAKOA = 'bilduma';

class bildumaStorage {
  static async denakLortu() {
    const json = await fetch('/api/bilduma')
    const bilduma = await json.json()
    if(bilduma.success && bilduma.data.length>0){
      return bilduma.data
    }else{
      return []
    }
  }

  static async gorde(item) {
    
      const json=await fetch('/api/bilduma', {method: "POST",
      headers: {
        "Content-Type": "application/json; charset=UTF-8",
      },
      body: JSON.stringify({item: item.cardId, iruzkina: item.iruzkina, balorazioa: item.balorazioa})
    })
    const erantzuna = await json.json();
    if(!erantzuna.success){
      return false
    }
    return true
  }

  static async itemBezalaLortu() {
    const bilduma = await bildumaStorage.denakLortu()
    return bilduma.map(item=>Item.fromStorageObject(item))
  }

  static async ezabatu(id) {
    await fetch(`/api/bilduma/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      }
    });
  }

  static async eguneratu(id, balorazioa, iruzkina){
    await fetch(`/api/bilduma/${id}`, {
      method: 'PATCH', // Método HTTP en mayúsculas
      headers: {
        'Content-Type': 'application/json', // Indica que envías JSON
      },
      body: JSON.stringify({balorazioa: balorazioa, iruzkina:iruzkina}) 
    });
  }

  static async hustu() {
    await fetch(`/api/bilduma/`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      }
    });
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
}
