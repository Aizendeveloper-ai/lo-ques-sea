const form = document.getElementById("form");
const out = document.getElementById("out");

/* BASE DE DATOS */
const ejercicios = {
  pecho: [
    {n:"Press banca", tipo:"compuesto"},
    {n:"Press inclinado", tipo:"compuesto"},
    {n:"Aperturas", tipo:"aislado"}
  ],
  espalda: [
    {n:"Dominadas", tipo:"compuesto"},
    {n:"Remo barra", tipo:"compuesto"},
    {n:"Jalón al pecho", tipo:"aislado"}
  ],
  pierna: [
    {n:"Sentadilla", tipo:"compuesto"},
    {n:"Prensa", tipo:"compuesto"},
    {n:"Peso muerto rumano", tipo:"compuesto"},
    {n:"Curl femoral", tipo:"aislado"}
  ],
  hombro: [
    {n:"Press militar", tipo:"compuesto"},
    {n:"Elevaciones laterales", tipo:"aislado"}
  ],
  brazo: [
    {n:"Curl bíceps", tipo:"aislado"},
    {n:"Extensión tríceps", tipo:"aislado"}
  ]
};

const alimentosDB = {
  pollo: {p:22,c:0,g:2},
  carne: {p:26,c:0,g:10},
  huevo: {p:6,c:1,g:5},
  atun: {p:23,c:0,g:1},
  arroz: {p:2,c:28,g:0},
  papa: {p:2,c:20,g:0},
  avena: {p:5,c:30,g:3},
  aceite: {p:0,c:0,g:10}
};

/* EVENTO */
form.addEventListener("submit", function(e){
  e.preventDefault();

  const data = getData();

  if (!data) return; // validación

  localStorage.setItem("user", JSON.stringify(data));

  const calorias = calcCal(data);
  const macros = calcMacros(calorias, data.peso);

  const rutina = rutinaSmart(data);
  const dieta = dietaSmart(macros, data);

  render(calorias, macros, rutina, dieta);
});

/* OBTENER DATOS */
function getData(){

  const edad = +document.getElementById("edad").value;
  const peso = +document.getElementById("peso").value;
  const altura = +document.getElementById("altura").value;
  const dias = +document.getElementById("dias").value;
  const comidas = +document.getElementById("comidas").value;
  const nivel = document.getElementById("nivel").value;
  const objetivo = document.getElementById("objetivo").value;

  if (!edad || !peso || !altura || !dias || !comidas) {
    alert("Completa todos los campos");
    return null;
  }

  return {
    edad,
    peso,
    altura,
    dias,
    comidas,
    nivel,
    objetivo,
    alimentos:[...document.querySelectorAll(".food:checked")].map(x=>x.value)
  };
}

/* CALORÍAS */
function calcCal(d){
  let tmb=(10*d.peso)+(6.25*d.altura)-(5*d.edad)+5;
  if(d.objetivo==="volumen") tmb+=300;
  if(d.objetivo==="definicion") tmb-=300;
  return Math.round(tmb);
}

/* MACROS */
function calcMacros(cal,peso){
  let p=peso*2;
  let g=peso*0.8;
  let c=(cal-(p*4+g*9))/4;
  return {p:Math.round(p),g:Math.round(g),c:Math.round(c)};
}

/* RUTINA */
function rutinaSmart(d){

  let split = d.dias<=3
    ? ["full","full","full"]
    : d.dias===4
    ? ["upper","lower","upper","lower"]
    : ["push","pull","legs","push","pull","legs"];

  let rir = d.objetivo==="fuerza" ? "RIR 1" :
            d.objetivo==="volumen" ? "RIR 1-2" : "RIR 2-3";

  let html="";

  split.forEach((dia,i)=>{
    html+=`<h4>Día ${i+1}</h4>`;

    let grupos = getGrupos(dia);

    grupos.forEach(g=>{
      let lista = ejercicios[g];

      let comp = lista.find(x=>x.tipo==="compuesto");
      let aisl = lista.find(x=>x.tipo==="aislado");

      if(comp){
        html+=`<p>${comp.n} | 4x6-10 | ${rir} | 120s</p>`;
      }

      if(aisl){
        html+=`<p>${aisl.n} | 3x10-15 | ${rir} | 60s</p>`;
      }
    });
  });

  html+=`
  <h4>Progresión</h4>
  Semana 1: RIR 3<br>
  Semana 2: RIR 2<br>
  Semana 3: RIR 1<br>
  Semana 4: Deload
  `;

  return html;
}

function getGrupos(tipo){
  if(tipo==="push") return ["pecho","hombro","brazo"];
  if(tipo==="pull") return ["espalda","brazo"];
  if(tipo==="legs") return ["pierna"];
  if(tipo==="upper") return ["pecho","espalda","hombro","brazo"];
  if(tipo==="lower") return ["pierna"];
  return ["pecho","espalda","pierna"];
}

function dietaSmart(macros, d){

  let comidas = d.comidas;
  let prot = macros.p/comidas;
  let carb = macros.c/comidas;
  let grasa = macros.g/comidas;

  let fuentes = d.alimentos.length ? d.alimentos : ["pollo","huevo","carne"];

  let html="";

  for(let i=1;i<=comidas;i++){

    let pFood = fuentes[i % fuentes.length];
    let cFood = ["arroz","papa","avena"][i%3];

    let aceite = "aceite de oliva";

    let pGr = Math.round((prot / alimentosDB[pFood].p)*100);
    let cGr = Math.round((carb / alimentosDB[cFood].c)*100);
    let gGr = Math.round((grasa / 10)*10);

   html+=`
<div class="meal">

  <div class="meal-header">
    <h4>Comida ${i}</h4>
  </div>

  <div class="meal-content">
    <p><strong>Proteína:</strong> ${pGr}g de ${pFood}</p>
    <p><strong>Carbohidrato:</strong> ${cGr}g de ${cFood}</p>
    <p><strong>Grasa:</strong> ${gGr}g de aceite de oliva</p>
  </div>

  <div class="meal-alt">
    Alternativas grasas: aguacate, frutos secos, mantequilla
  </div>

</div>
`;
;
  }

  html+=`
  <h4>Notas</h4>
  <p>
  Las cantidades están calculadas para cumplir tus macros diarios. Puedes intercambiar alimentos
  por equivalentes manteniendo proteínas, carbohidratos y grasas similares.
  </p>
  `;

  return html;
}
function render(cal,mac,rut,diet){
  out.innerHTML=`

  <div class="result-card">

    <h2>Resumen Nutricional</h2>

    <div class="macro-grid">
      <div class="macro"><h3>${cal}</h3><span>Calorías</span></div>
      <div class="macro"><h3>${mac.p}g</h3><span>Proteína</span></div>
      <div class="macro"><h3>${mac.c}g</h3><span>Carbs</span></div>
      <div class="macro"><h3>${mac.g}g</h3><span>Grasas</span></div>
    </div>

    <div class="info-block">
      <h3>Interpretación</h3>
      <ul>
        <li><strong>Calorías:</strong> Energía total diaria según objetivo.</li>
        <li><strong>Proteínas:</strong> Construcción y reparación muscular.</li>
        <li><strong>Carbohidratos:</strong> Fuente principal de energía.</li>
        <li><strong>Grasas:</strong> Función hormonal y energía sostenida.</li>
      </ul>
    </div>

    <div class="info-block">
      <h3>Intensidad (RIR)</h3>
      <p>RIR indica cuántas repeticiones te quedan antes del fallo.</p>
      <ul>
        <li>RIR 3 → esfuerzo moderado</li>
        <li>RIR 2 → esfuerzo alto</li>
        <li>RIR 1 → casi al fallo</li>
        <li>RIR 0 → fallo muscular</li>
      </ul>
    </div>

  </div>

  <div class="result-card">
    <h2>Rutina de Entrenamiento</h2>
    ${rut}
  </div>

  <div class="result-card">
    <h2>Plan de Alimentación</h2>
    ${diet}
  </div>
  `;
}
