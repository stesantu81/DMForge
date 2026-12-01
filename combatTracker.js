/**
 * CombatTracker - Modulo per la gestione del combattimento
 * Utilizza il pattern IIFE (Immediately Invoked Function Expression)
 * per incapsulare lo stato e i metodi, esponendo solo un'API pubblica.
 */
const CombatTracker = (() => {

    // Chiave usata per salvare/caricare i dati dal localStorage
    const STORAGE_KEY = 'combat.entities';

    // Array che contiene tutte le entità (personaggi, mostri, ecc.) nel combattimento
    let entities = [];

    // Carica i combattenti salvati (o una lista vuota se non c'è niente)
    function loadState() {
        entities = Storage.get(STORAGE_KEY,[]);
    }

    // Salva i combattenti, così restano anche ricaricando la pagina
    function saveState() {
        Storage.set(STORAGE_KEY,entities);

    }

    // Avvio del modulo: carica i dati e disegna la pagina
    function init(){
        loadState();
        render();
    }

    // Crea un combattente dai dati del form, lo aggiunge, riordina per iniziativa e salva
    function addEntity(data){
        const entity = {
        id:crypto.randomUUID(),
        name:data.name ,
        hpMax:Number(data.hp),
        initiative:Number(data.initiative) ,
        ac:Number(data.ac) ,
        hpCurrent:Number(data.hp) ,
        };
        entities.push(entity);
        entities.sort((a, b) => b.initiative - a.initiative);
        saveState();
        
    }

    // Clic su "Add": legge il form, controlla che sia completo, aggiunge e ridisegna
    function handleAdd() {
        const name = document.getElementById("cf-name").value.trim();
        const hp = document.getElementById("cf-hp").value;
        const initiative = document.getElementById("cf-init").value;
        const ac = document.getElementById("cf-ac").value;

        if (name === "" || hp === "" || initiative === "" || ac === "") {
            alert("Compila tutti i campi");
            return;
        }
    
        addEntity({ name: name, hp: hp, initiative: initiative, ac: ac });
        render();
    }

    // Cambia gli HP di un combattente, tra 0 e hpMax, poi salva e ridisegna
    function changeHP(id,amount){
        const entity = entities.find(e=> e.id === id);
        entity.hpCurrent = entity.hpCurrent + amount;
        if(entity.hpCurrent<0){
            entity.hpCurrent = 0;
        }
        if (entity.hpCurrent > entity.hpMax){
            entity.hpCurrent = entity.hpMax;
        }
        saveState();
        render();
    }
    // Toglie un combattente dalla lista, poi salva e ridisegna
    function removeEntity(id){
        entities = entities.filter( e=> e.id !== id);
        saveState();
        render();
        }
    // Disegna il form e la lista dei combattenti, poi collega i bottoni ai clic
    function render(){
       const root = document.getElementById("module-combat");
       root.innerHTML = `
       <h2>Combat Tracker</h2>
       <input type="text" id="cf-name" placeholder="Nome" required>
       <input type="number" id="cf-hp" placeholder="HP" required>
       <input type="number" id="cf-init" placeholder="Initiative" required>
       <input type="number" id="cf-ac" placeholder="AC" required>
       <button id="cf-add">Add</button>
       <div id="entities">
       </div>
       `;
       document.getElementById("cf-add").addEventListener("click", handleAdd);
       const list = document.getElementById("entities");
       let html ="";
       entities.forEach(entity => {
        html += `<div>${entity.initiative} - ${entity.name} - ${entity.ac} - ${entity.hpCurrent}/${entity.hpMax}
        <button data-id="${entity.id}">-1</button>
        <button data-id="${entity.id}">+1</button>
        <button data-id="${entity.id}">-10</button>
        <button data-id="${entity.id}">+10</button>
        <button data-id="${entity.id}">X</button>
        </div>`;
       });
       list.innerHTML = html;
       const buttons = list.querySelectorAll("button");
       buttons.forEach(button => {
        button.addEventListener("click",() => {
            if(button.textContent === "X"){
                removeEntity(button.dataset.id);
                return;
            }
            changeHP(button.dataset.id, Number(button.textContent));
        });
       });
    }

    // API pubblica del modulo: oggetto con i metodi accessibili dall'esterno
    return {init};

})();