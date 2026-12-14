// Interacciones de la guía Blender desde cero

// Menú móvil
const menuToggle = document.getElementById('menuToggle');
const mainNav = document.getElementById('mainNav');
menuToggle.addEventListener('click', () => {
  const open = mainNav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
});
mainNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  mainNav.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
}));

// DIAGNÓSTICO INICIAL: registra el punto de partida, no es una nota académica.
let diagnosticScore = null;
let finalExamScore = null;
let studentName = '';
let studentCourse = '';
const diagnosticForm = document.getElementById('diagnosticForm');
if (diagnosticForm) {
  diagnosticForm.addEventListener('submit', event => {
    event.preventDefault();
    const values = ['diag1', 'diag2', 'diag3', 'diag4', 'diag5', 'diag6'].map(id => Number(document.getElementById(id).value));
    if (['diag1', 'diag2', 'diag3', 'diag4', 'diag5', 'diag6'].some(id => document.getElementById(id).value === '')) {
      alert('Responde las seis preguntas para conocer tu nivel inicial.');
      return;
    }
    studentName = document.getElementById('studentName').value.trim();
    studentCourse = document.getElementById('studentCourse').value.trim();
    if (!studentName || !studentCourse) {
      alert('Escribe tu nombre y curso para continuar y generar tu informe.');
      return;
    }
    diagnosticScore = values.reduce((sum, value) => sum + value, 0);
    const result = document.getElementById('diagnosticResult');
    document.getElementById('diagnosticScore').textContent = `${diagnosticScore} / 12`;
    let message = 'Estás comenzando desde cero. No te preocupes: sigue la guía desde la introducción y practica cada herramienta.';
    if (diagnosticScore >= 9) message = 'Tienes una base inicial sólida. Presta atención a los detalles y profundiza en las herramientas y modificadores.';
    else if (diagnosticScore >= 5) message = 'Ya reconoces algunos conceptos. La guía te ayudará a organizar y reforzar tus conocimientos.';
    document.getElementById('diagnosticMessage').textContent = message;
    result.hidden = false;
    result.scrollIntoView({ behavior: 'smooth', block: 'center' });
    updateReport();
  });
}

['studentName', 'studentCourse'].forEach(id => {
  const field = document.getElementById(id);
  field?.addEventListener('input', () => {
    studentName = document.getElementById('studentName').value.trim();
    studentCourse = document.getElementById('studentCourse').value.trim();
    updateReport();
  });
});


// Demostración Modo Objeto / Modo Edición
const modeInfo = {
  object: {
    symbol: '▣',
    title: 'Objeto completo seleccionado',
    text: 'En este modo puedes transformar el objeto como una sola unidad.'
  },
  edit: {
    symbol: '⬡',
    title: 'Geometría de la malla editable',
    text: 'En este modo puedes seleccionar vértices, aristas o caras y cambiar la forma.'
  }
};
const modeResult = document.getElementById('modeResult');
document.querySelectorAll('.mode-button').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.mode-button').forEach(b => b.classList.remove('active'));
    button.classList.add('active');
    const data = modeInfo[button.dataset.mode];
    modeResult.querySelector('.result-symbol').textContent = data.symbol;
    modeResult.querySelector('strong').textContent = data.title;
    modeResult.querySelector('p').textContent = data.text;
  });
});

// Ventanas de explicación de modificadores
const modifierInfo = {
  bevel: ['Bevel', 'Imagina un cubo con esquinas muy marcadas. Bevel crea pequeños biseles o redondeos en sus aristas. Es útil para que un objeto se vea menos afilado y más trabajado.', 'Prueba a cambiar Amount (cantidad) y Segments (segmentos). Más segmentos producen un borde más redondeado.'],
  mirror: ['Mirror', 'Modela una mitad de un objeto y Mirror crea la otra mitad de forma simétrica. Es frecuente en modelos como rostros, muebles o vehículos.', 'Coloca el origen y el eje correctamente. Puedes activar X, Y o Z según la simetría que necesites.'],
  solidify: ['Solidify', 'Una superficie plana, como una hoja, puede recibir grosor con Solidify. El modificador genera una pared con espesor.', 'Ajusta Thickness (espesor) para controlar cuánto grosor se añade.'],
  subdivision: ['Subdivision Surface', 'Este modificador subdivide la malla y suaviza su superficie. Un cubo puede convertirse en una forma redondeada.', 'Empieza con niveles bajos para no aumentar demasiado la complejidad de la malla.'],
  array: ['Array', 'Crea varias copias de un objeto en una fila, columna u otra distribución mediante sus opciones de desplazamiento.', 'Ajusta Count (cantidad) y Relative Offset (desplazamiento relativo) para controlar las copias.'],
  boolean: ['Boolean', 'Permite usar un objeto como herramienta para unir dos volúmenes, restar uno de otro o conservar su intersección.', 'Necesitas un objeto objetivo y elegir la operación: Difference, Union o Intersect.']
};
const infoModal = document.getElementById('infoModal');
document.querySelectorAll('.learn-more').forEach(button => {
  button.addEventListener('click', () => {
    const info = modifierInfo[button.dataset.info];
    document.getElementById('modalTitle').textContent = info[0];
    document.getElementById('modalText').textContent = info[1];
    document.getElementById('modalTip').textContent = info[2];
    infoModal.classList.add('open');
    infoModal.setAttribute('aria-hidden', 'false');
  });
});
function closeModal() {
  infoModal.classList.remove('open');
  infoModal.setAttribute('aria-hidden', 'true');
}
document.getElementById('modalClose').addEventListener('click', closeModal);
infoModal.addEventListener('click', event => { if (event.target === infoModal) closeModal(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeModal(); });

// ACTIVIDADES INTERACTIVAS
const activityStatus = [false, false, false, false, false, false, false, false];

function setActivityDone(index, done) {
  activityStatus[index] = done;
  updateActivityProgress();
  updateReport();
}

function showFeedback(id, message, good) {
  const element = document.getElementById(id);
  element.textContent = message;
  element.className = `activity-feedback ${good ? 'good' : 'bad'}`;
}

function updateActivityProgress() {
  const count = activityStatus.filter(Boolean).length;
  document.getElementById('progressText').textContent = `${count} de 8 actividades completadas`;
  document.getElementById('progressBar').style.width = `${(count / 6) * 100}%`;
}

// Reto 1: elegir la herramienta correcta
const activityOneFeedback = 'activityOneFeedback';
document.querySelectorAll('#activityOne button').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('#activityOne button').forEach(item => item.classList.remove('selected', 'correct', 'wrong'));
    button.classList.add('selected');
    const correct = button.dataset.answer === 'scale';
    button.classList.add(correct ? 'correct' : 'wrong');
    showFeedback(activityOneFeedback, correct
      ? '¡Muy bien! Escalar (S) cambia el tamaño del objeto.'
      : 'Inténtalo otra vez. La herramienta que cambia el tamaño es Escalar.', correct);
    setActivityDone(0, correct);
  });
});

// Reto 2: clasificar tareas por modo
let activityTwoDone = false;
document.getElementById('checkMatch').addEventListener('click', () => {
  const values = ['taskOne', 'taskTwo', 'taskThree'].map(id => document.getElementById(id).value);
  if (values.some(value => !value)) {
    showFeedback('activityTwoFeedback', 'Completa las tres selecciones antes de comprobar.', false);
    return;
  }
  const correct = ['object', 'edit', 'edit'];
  const count = values.filter((value, index) => value === correct[index]).length;
  activityTwoDone = count === 3;
  showFeedback('activityTwoFeedback', count === 3
    ? '¡Excelente! Diferenciaste correctamente los dos modos.'
    : `Tienes ${count} de 3 respuestas correctas. Revisa qué modo permite editar la malla.`, activityTwoDone);
  setActivityDone(1, activityTwoDone);
});

// Reto 3: asociar atajos con herramientas
 document.getElementById('checkShortcuts').addEventListener('click', () => {
  const values = ['shortcutG', 'shortcutR', 'shortcutS'].map(id => document.getElementById(id).value);
  if (values.some(value => !value)) {
    showFeedback('shortcutFeedback', 'Selecciona una acción para cada atajo.', false);
    return;
  }
  const correct = ['move', 'rotate', 'scale'];
  const count = values.filter((value, index) => value === correct[index]).length;
  const done = count === 3;
  showFeedback('shortcutFeedback', done
    ? '¡Perfecto! G = mover, R = rotar y S = escalar.'
    : `Acertaste ${count} de 3. Recuerda: G mueve, R rota y S escala.`, done);
  setActivityDone(2, done);
});

// Reto 4: ordenar el flujo para añadir un modificador
 document.getElementById('checkOrder').addEventListener('click', () => {
  const values = ['orderA', 'orderB', 'orderC', 'orderD'].map(id => document.getElementById(id).value);
  if (values.some(value => !value)) {
    showFeedback('orderFeedback', 'Asigna un número a los cuatro pasos.', false);
    return;
  }
  const unique = new Set(values).size === 4;
  const correct = ['1', '2', '3', '4'];
  const done = unique && values.every((value, index) => value === correct[index]);
  showFeedback('orderFeedback', done
    ? '¡Bien ordenado! Primero seleccionas el objeto, luego abres Modificadores, agregas uno y finalmente lo ajustas.'
    : 'El orden no es correcto o repetiste números. Recuerda: seleccionar → abrir Modificadores → Add Modifier → ajustar.', done);
  setActivityDone(3, done);
});

// Reto 5: escoger el modificador adecuado
 document.querySelectorAll('#modifierChallenge button').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('#modifierChallenge button').forEach(item => item.classList.remove('selected', 'correct', 'wrong'));
    button.classList.add('selected');
    const correct = button.dataset.answer === 'mirror';
    button.classList.add(correct ? 'correct' : 'wrong');
    showFeedback('modifierFeedback', correct
      ? '¡Correcto! Mirror refleja la geometría para crear una forma simétrica.'
      : 'No exactamente. Busca el modificador que refleja la geometría como en un espejo.', correct);
    setActivityDone(4, correct);
  });
});

// Reto 6: reconocer vértice, arista y cara
 document.getElementById('checkMesh').addEventListener('click', () => {
  const values = ['meshVertex', 'meshEdge', 'meshFace'].map(id => document.getElementById(id).value);
  if (values.some(value => !value)) {
    showFeedback('meshFeedback', 'Completa las tres definiciones.', false);
    return;
  }
  const correct = ['vertex', 'edge', 'face'];
  const count = values.filter((value, index) => value === correct[index]).length;
  const done = count === 3;
  showFeedback('meshFeedback', done
    ? '¡Genial! Vértice = punto, arista = línea y cara = superficie.'
    : `Tienes ${count} de 3 correctas. Repasa los tres componentes de una malla.`, done);
  setActivityDone(5, done);
});

// Reto 7: identificar componentes directamente sobre el dibujo de una malla
const meshSequence = ['vertex', 'edge', 'face'];
const meshToolNames = { vertex: 'Vértice', edge: 'Arista', face: 'Cara' };
let meshSequenceIndex = 0;
const foundMeshComponents = new Set();

function updateMeshTask() {
  const current = meshSequence[meshSequenceIndex];
  const title = document.getElementById('meshTaskTitle');
  const status = document.getElementById('meshToolStatus');
  if (meshSequenceIndex < meshSequence.length) {
    title.textContent = `${meshSequenceIndex + 1}. Encuentra ${meshToolNames[current].toLowerCase() === 'arista' ? 'una arista' : meshToolNames[current].toLowerCase() === 'cara' ? 'una cara' : 'un vértice'}`;
    status.textContent = current === 'vertex'
      ? 'Haz clic directamente en uno de los puntos naranjas del cubo.'
      : current === 'edge'
        ? '¡Bien! Ahora haz clic en una línea del cubo.'
        : '¡Ya casi! Ahora haz clic en una de las superficies del cubo.';
  } else {
    title.textContent = '¡Reto completado!';
    status.textContent = 'Identificaste vértice, arista y cara directamente en el dibujo.';
  }
  document.querySelectorAll('[data-mesh-step]').forEach(item => {
    const step = item.dataset.meshStep;
    item.classList.toggle('current', step === current);
    item.classList.toggle('completed', foundMeshComponents.has(step));
  });
}

document.querySelectorAll('.mesh-hotspots [data-component]').forEach(target => {
  const selectTarget = () => {
    if (meshSequenceIndex >= meshSequence.length) return;
    const expected = meshSequence[meshSequenceIndex];
    const component = target.dataset.component;
    if (component !== expected) {
      const expectedName = meshToolNames[expected].toLowerCase();
      showFeedback('meshGameFeedback', `Busca ${expected === 'edge' ? 'una' : expected === 'face' ? 'una' : 'un'} ${expectedName}. ${expected === 'vertex' ? 'Es uno de los puntos.' : expected === 'edge' ? 'Es una línea que une dos puntos.' : 'Es una superficie del cubo.'}`, false);
      return;
    }
    foundMeshComponents.add(component);
    target.classList.add('found');
    meshSequenceIndex += 1;
    document.getElementById('meshGameProgress').textContent = `${foundMeshComponents.size} / 3 componentes identificados`;
    updateMeshTask();
    showFeedback('meshGameFeedback', meshSequenceIndex === 3
      ? '¡Excelente! Identificaste los tres componentes directamente en la malla.'
      : `¡Correcto! Encontraste ${meshToolNames[component].toLowerCase()}. Continúa con el siguiente elemento indicado.`, true);
    if (meshSequenceIndex === 3) setActivityDone(6, true);
  };
  target.addEventListener('click', selectTarget);
  target.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      selectTarget();
    }
  });
});

document.getElementById('resetMeshGame').addEventListener('click', () => {
  meshSequenceIndex = 0;
  foundMeshComponents.clear();
  document.querySelectorAll('.mesh-hotspots [data-component]').forEach(target => target.classList.remove('found'));
  document.getElementById('meshGameProgress').textContent = '0 / 3 componentes identificados';
  updateMeshTask();
  showFeedback('meshGameFeedback', 'Reto reiniciado. Sigue la indicación y haz clic en el cubo.', true);
  setActivityDone(6, false);
});

// Reto 8: construir un modelo siguiendo una secuencia visual
let buildStage = 0;
const buildStageMessages = [
  'Comienza por el paso 01.',
  '¡Plano creado! Ahora dale grosor para convertirlo en una plataforma.',
  '¡Ya tiene grosor! Añade las cuatro patas para completar el modelo.',
  '¡Modelo terminado! Construiste una plataforma por etapas.'
];
document.querySelectorAll('[data-build-step]').forEach(button => {
  button.addEventListener('click', () => {
    const step = Number(button.dataset.buildStep);
    if (step !== buildStage + 1) {
      showFeedback('buildGameFeedback', `Sigue el orden: primero el paso ${String(buildStage + 1).padStart(2, '0')}.`, false);
      return;
    }
    buildStage = step;
    const model = document.getElementById('buildObject');
    model.setAttribute('class', `build-model stage-${buildStage}`);
    button.classList.add('completed');
    document.getElementById('buildStageLabel').textContent = ['MODELO INICIAL · PLANO', 'PASO 01 · PLANO CREADO', 'PASO 02 · PLATAFORMA CON GROSOR', 'PASO 03 · PLATAFORMA CON PATAS'][buildStage];
    document.getElementById('buildFeedback').textContent = buildStageMessages[buildStage];
    showFeedback('buildGameFeedback', buildStage === 3
      ? '¡Reto completado! Aplicaste una secuencia de construcción de un modelo sencillo.'
      : 'Paso correcto. Observa cómo cambia la figura y continúa.', true);
    if (buildStage === 3) setActivityDone(7, true);
  });
});

document.getElementById('resetBuildGame').addEventListener('click', () => {
  buildStage = 0;
  document.getElementById('buildObject').setAttribute('class', 'build-model stage-0');
  document.querySelectorAll('[data-build-step]').forEach(button => button.classList.remove('completed'));
  document.getElementById('buildStageLabel').textContent = 'MODELO INICIAL · PLANO';
  document.getElementById('buildFeedback').textContent = buildStageMessages[0];
  showFeedback('buildGameFeedback', 'Modelo reiniciado. Comienza por el paso 01.', true);
  setActivityDone(7, false);
});

// Cuestionario final
const questions = [
  {
    question: '¿Para qué se utiliza principalmente Blender?',
    options: ['Crear y editar contenido 3D', 'Escribir documentos de texto', 'Administrar bases de datos', 'Editar únicamente fotografías'],
    correct: 0,
    explanation: 'Blender es una suite de creación 3D que incluye modelado, animación, materiales y renderizado.'
  },
  {
    question: '¿En qué área observas y manipulas los objetos de la escena?',
    options: ['Outliner', 'Vista 3D (Viewport)', 'Línea de tiempo', 'Panel de preferencias'],
    correct: 1,
    explanation: 'La Vista 3D es el espacio central donde visualizas y trabajas con los objetos.'
  },
  {
    question: '¿Qué modo permite mover, rotar o escalar un objeto completo?',
    options: ['Modo Edición', 'Modo Escultura', 'Modo Objeto', 'Modo Pintura de textura'],
    correct: 2,
    explanation: 'El Modo Objeto permite transformar el objeto como una unidad completa.'
  },
  {
    question: '¿Qué elementos componen la geometría básica de una malla?',
    options: ['Cámara, luz y material', 'Vértices, aristas y caras', 'Ejes, colores y texturas', 'Fotogramas, pistas y audio'],
    correct: 1,
    explanation: 'Una malla está formada por vértices, aristas y caras.'
  },
  {
    question: '¿Qué atajo se utiliza habitualmente para escalar un objeto seleccionado?',
    options: ['G', 'R', 'S', 'E'],
    correct: 2,
    explanation: 'S activa Scale (Escalar). G es mover, R es rotar y E es extruir.'
  },
  {
    question: '¿Qué modificador permite crear una copia simétrica de la geometría?',
    options: ['Array', 'Mirror', 'Bevel', 'Solidify'],
    correct: 1,
    explanation: 'Mirror refleja la geometría a través de un eje para crear simetría.'
  },
  {
    question: '¿Cuál es la función principal de Solidify?',
    options: ['Añadir grosor a una superficie', 'Crear una animación', 'Cambiar el color del objeto', 'Duplicar objetos en fila'],
    correct: 0,
    explanation: 'Solidify genera espesor en una superficie o malla.'
  },
  {
    question: '¿Dónde se encuentran los modificadores de un objeto?',
    options: ['En la línea de tiempo', 'En el Outliner', 'En el panel de Propiedades, pestaña Modificadores', 'En la barra de estado'],
    correct: 2,
    explanation: 'Los modificadores se gestionan desde la pestaña Modificadores del panel de Propiedades, identificada por una llave inglesa.'
  },
  {
    question: '¿Qué herramienta permite extender una cara y crear geometría nueva?',
    options: ['Extrude (E)', 'Scale (S)', 'Rotate (R)', 'Array'],
    correct: 0,
    explanation: 'Extrude permite extender una región, cara o arista y generar geometría nueva.'
  },
  {
    question: '¿Qué vista permite observar el objeto desde arriba?',
    options: ['Frontal', 'Lateral', 'Superior', 'Cámara'],
    correct: 2,
    explanation: 'La vista superior permite observar el objeto desde arriba.'
  }
];
let currentQuestion = 0;
let selectedAnswer = null;
let score = 0;
const quizContent = document.getElementById('quizContent');
const quizResult = document.getElementById('quizResult');
const nextButton = document.getElementById('nextQuestion');

function renderQuestion() {
  const q = questions[currentQuestion];
  selectedAnswer = null;
  document.getElementById('questionCounter').textContent = `PREGUNTA ${String(currentQuestion + 1).padStart(2, '0')} / ${questions.length}`;
  document.getElementById('quizProgress').style.width = `${(currentQuestion / questions.length) * 100}%`;
  document.getElementById('questionText').textContent = q.question;
  document.getElementById('answerNotice').textContent = 'Selecciona una respuesta para continuar.';
  nextButton.disabled = true;
  nextButton.textContent = currentQuestion === questions.length - 1 ? 'Ver resultado →' : 'Siguiente pregunta →';
  const options = document.getElementById('quizOptions');
  options.innerHTML = '';
  q.options.forEach((option, index) => {
    const button = document.createElement('button');
    button.className = 'quiz-option';
    button.innerHTML = `<span class="option-letter">${String.fromCharCode(65 + index)}</span><span></span>`;
    button.querySelector('span:last-child').textContent = option;
    button.addEventListener('click', () => {
      options.querySelectorAll('button').forEach(b => b.classList.remove('selected'));
      button.classList.add('selected');
      selectedAnswer = index;
      nextButton.disabled = false;
      document.getElementById('answerNotice').textContent = 'Respuesta seleccionada. ¡Continúa!';
    });
    options.appendChild(button);
  });
}
nextButton.addEventListener('click', () => {
  if (selectedAnswer === null) return;
  const q = questions[currentQuestion];
  if (selectedAnswer === q.correct) score++;
  currentQuestion++;
  if (currentQuestion < questions.length) {
    renderQuestion();
  } else {
    showResult();
  }
});
function showResult() {
  quizContent.hidden = true;
  quizResult.hidden = false;
  document.getElementById('quizProgress').style.width = '100%';
  document.getElementById('questionCounter').textContent = 'FINALIZADO';
  document.getElementById('finalScore').textContent = `${score} / ${questions.length}`;
  finalExamScore = score;
  updateReport();
  const percentage = score / questions.length;
  let message = '¡Buen intento! Vuelve a revisar los conceptos y repite el cuestionario para seguir mejorando.';
  if (percentage === 1) message = '¡Excelente trabajo! Dominas los conceptos básicos de esta guía. Ahora puedes practicar en Blender.';
  else if (percentage >= .75) message = '¡Muy bien! Tienes una buena base. Repasa los detalles que te falten y sigue practicando.';
  else if (percentage >= .5) message = 'Vas por buen camino. Revisa las secciones de modos, herramientas y modificadores para reforzar lo aprendido.';
  document.getElementById('finalMessage').textContent = message;
}
document.getElementById('restartQuiz').addEventListener('click', () => {
  finalExamScore = null;
  updateReport();
  currentQuestion = 0;
  score = 0;
  quizContent.hidden = false;
  quizResult.hidden = true;
  renderQuestion();
});
// PANEL DE RESULTADOS Y GENERACIÓN DEL INFORME PDF
const activityNames = [
  'Identificación de herramienta: Escalar',
  'Clasificación: Modo Objeto y Modo Edición',
  'Relación de atajos G, R y S',
  'Orden del proceso para añadir modificador',
  'Selección del modificador Mirror',
  'Completar definiciones de vértice, arista y cara',
  'Identificación de vértice, arista y cara mediante dibujo interactivo',
  'Construcción visual de un modelo 3D por etapas'
];

function updateReport() {
  const completed = activityStatus.filter(Boolean).length;
  const diagCard = document.getElementById('reportDiagnostic');
  const actCard = document.getElementById('reportActivities');
  const finalCard = document.getElementById('reportFinal');
  if (!diagCard || !actCard || !finalCard) return;

  const nameField = document.getElementById('studentName');
  const courseField = document.getElementById('studentCourse');
  if (nameField) studentName = nameField.value.trim();
  if (courseField) studentCourse = courseField.value.trim();
  document.getElementById('reportStudentName').textContent = studentName || 'Datos pendientes';
  document.getElementById('reportStudentCourse').textContent = studentCourse || '—';

  diagCard.textContent = diagnosticScore === null ? 'Pendiente' : `${diagnosticScore} / 12`;
  document.getElementById('reportDiagnosticText').textContent = diagnosticScore === null
    ? 'Completa el diagnóstico para registrar tu nivel inicial.'
    : 'Resultado de referencia, no corresponde a una nota académica.';
  actCard.textContent = `${completed} / ${activityStatus.length}`;
  document.getElementById('reportActivitiesText').textContent = completed === activityStatus.length
    ? '¡Completaste todos los retos prácticos!'
    : `Has completado ${completed} de ${activityStatus.length} actividades prácticas.`;
  finalCard.textContent = finalExamScore === null ? 'Pendiente' : `${finalExamScore} / 10`;
  document.getElementById('reportFinalText').textContent = finalExamScore === null
    ? 'Responde el cuestionario final de 10 preguntas.'
    : finalExamScore >= 9 ? 'Excelente. Dominas los fundamentos de Blender.'
    : finalExamScore >= 7 ? 'Muy bien. Comprendiste los principales conceptos.'
    : finalExamScore >= 5 ? 'Refuerza algunos contenidos y vuelve a practicar.'
    : 'Revisa los contenidos y vuelve a intentarlo.';

  document.getElementById('comparisonInitial').textContent = diagnosticScore === null ? '—' : `${Math.round(diagnosticScore / 12 * 100)}%`;
  document.getElementById('comparisonFinal').textContent = finalExamScore === null ? '—' : `${finalExamScore * 10}%`;
  const comparison = document.getElementById('comparisonText');
  if (diagnosticScore !== null && finalExamScore !== null) {
    const difference = Math.round(finalExamScore * 10 - diagnosticScore / 12 * 100);
    comparison.textContent = difference > 0
      ? `Tu resultado final supera tu diagnóstico inicial por ${difference} puntos porcentuales. ¡Tu aprendizaje avanzó!`
      : difference < 0
        ? `El diagnóstico inicial fue ${Math.abs(difference)} puntos porcentuales mayor. Repasa los temas y vuelve a intentarlo.`
        : 'Tu porcentaje se mantuvo igual entre el diagnóstico y la evaluación final.';
  } else {
    comparison.textContent = 'Cuando completes el diagnóstico y la evaluación final, aquí podrás comparar tus resultados.';
  }
  const diagnosticPercent = diagnosticScore === null ? 0 : Math.round(diagnosticScore / 12 * 100);
  const activityPercent = Math.round(completed / activityStatus.length * 100);
  const finalPercent = finalExamScore === null ? 0 : finalExamScore * 10;
  document.getElementById('chartDiagnostic').style.width = `${diagnosticPercent}%`;
  document.getElementById('chartActivities').style.width = `${activityPercent}%`;
  document.getElementById('chartFinal').style.width = `${finalPercent}%`;
  document.getElementById('chartDiagnosticValue').textContent = diagnosticScore === null ? '—' : `${diagnosticPercent}%`;
  document.getElementById('chartActivitiesValue').textContent = `${activityPercent}%`;
  document.getElementById('chartFinalValue').textContent = finalExamScore === null ? '—' : `${finalPercent}%`;

  const identityComplete = Boolean(studentName && studentCourse);
  document.getElementById('downloadReport').disabled = finalExamScore === null || !identityComplete;
  document.getElementById('reportNote').textContent = !identityComplete
    ? 'Completa tu nombre y curso en el diagnóstico para habilitar el informe PDF.'
    : finalExamScore === null
      ? 'El informe estará disponible cuando termines la evaluación final.'
      : '¡Tu informe está listo! Puedes descargarlo en formato PDF.';
}

function createStyledReportPDF(data, filename) {
  // Informe visual de una página, generado localmente y sin dependencias externas.
  const W = 595;
  const H = 842;
  const commands = [];
  const C = {
    ink: [0.13, 0.12, 0.18],
    muted: [0.42, 0.41, 0.47],
    orange: [0.94, 0.42, 0.27],
    lilac: [0.49, 0.41, 0.88],
    green: [0.20, 0.62, 0.43],
    pale: [0.96, 0.95, 0.99],
    line: [0.88, 0.87, 0.91],
    white: [1, 1, 1],
    dark: [0.13, 0.12, 0.18],
    softGreen: [0.91, 0.97, 0.93],
    softOrange: [1, 0.95, 0.92],
    softLilac: [0.94, 0.93, 0.99]
  };
  const rgb = (color) => color.map(v => Number(v.toFixed(3))).join(' ');
  const rect = (x, y, w, h, color, radius = 0) => {
    commands.push('q', `${rgb(color)} rg`);
    if (radius > 0) {
      const r = Math.min(radius, w / 2, h / 2);
      const k = 0.5522847498;
      commands.push(
        `${x + r} ${y} m`, `${x + w - r} ${y} l`,
        `${x + w - r + r * k} ${y} ${x + w} ${y + r - r * k} ${x + w} ${y + r} c`,
        `${x + w} ${y + h - r} l`,
        `${x + w} ${y + h - r + r * k} ${x + w - r + r * k} ${y + h} ${x + w - r} ${y + h} c`,
        `${x + r} ${y + h} l`,
        `${x + r - r * k} ${y + h} ${x} ${y + h - r + r * k} ${x} ${y + h - r} c`,
        `${x} ${y + r} l`,
        `${x} ${y + r - r * k} ${x + r - r * k} ${y} ${x + r} ${y} c`,
        'f', 'Q'
      );
    } else {
      commands.push(`${x} ${y} ${w} ${h} re f`, 'Q');
    }
  };
  const line = (x1, y1, x2, y2, color = C.line, width = 1) => {
    commands.push('q', `${rgb(color)} RG`, `${width} w`, `${x1} ${y1} m ${x2} ${y2} l S`, 'Q');
  };
  const encodeHex = (value) => {
    const special = { '€': 128, '‚': 130, 'ƒ': 131, '„': 132, '…': 133, '†': 134, '‡': 135, 'ˆ': 136, '‰': 137, 'Š': 138, '‹': 139, 'Œ': 140, 'Ž': 142, '‘': 145, '’': 146, '“': 147, '”': 148, '•': 149, '–': 150, '—': 151, '˜': 152, '™': 153, 'š': 154, '›': 155, 'œ': 156, 'ž': 158, 'Ÿ': 159 };
    let out = '';
    for (const ch of String(value ?? '')) {
      let code = special[ch] ?? ch.codePointAt(0);
      if (code > 255) code = 63;
      out += code.toString(16).padStart(2, '0').toUpperCase();
    }
    return out;
  };
  const text = (value, x, y, size = 10, color = C.ink, bold = false) => {
    const safe = String(value ?? '');
    commands.push('BT', `/${bold ? 'F2' : 'F1'} ${size} Tf`, `${rgb(color)} rg`, `1 0 0 1 ${x} ${y} Tm`, `<${encodeHex(safe)}> Tj`, 'ET');
  };
  const section = (label, y) => {
    text(label.toUpperCase(), 42, y, 9, C.orange, true);
    line(42, y - 9, 553, y - 9, C.line, 0.7);
  };
  const clamp = (n) => Math.max(0, Math.min(100, Number(n) || 0));
  const fit = (value, max = 58) => {
    const s = String(value ?? '');
    return s.length > max ? `${s.slice(0, max - 1)}…` : s;
  };

  // Cabecera
  rect(0, 690, W, 152, C.dark);
  rect(42, 746, 42, 42, C.orange, 10);
  text('B', 56, 757, 25, C.white, true);
  text('BLENDER DESDE CERO', 98, 771, 17, C.white, true);
  text('INFORME DE APRENDIZAJE Y RESULTADOS', 99, 753, 8, [0.82, 0.80, 0.88], true);
  text('RESUMEN DE PROGRESO', 42, 718, 8, [0.82, 0.80, 0.88], true);
  text('Aprender · Practicar · Evaluar', 42, 702, 10, C.white, false);
  text(`Generado: ${data.date}`, 410, 718, 8, [0.82, 0.80, 0.88], false);

  // Identificación del estudiante
  rect(42, 620, 511, 54, C.pale, 9);
  text('DATOS DEL ESTUDIANTE', 56, 656, 8, C.lilac, true);
  text(fit(data.name, 38), 56, 637, 12, C.ink, true);
  text(`Curso y paralelo: ${fit(data.course, 35)}`, 315, 637, 9, C.muted, false);

  // Indicadores principales
  const cards = [
    { x: 42, title: 'DIAGNÓSTICO INICIAL', value: data.diagnostic === null ? 'Pendiente' : `${data.diagnostic}/12`, detail: data.diagnosticPercent === null ? 'Sin registro' : `${data.diagnosticPercent}% de aciertos`, color: C.lilac, bg: C.softLilac },
    { x: 216, title: 'ACTIVIDADES PRÁCTICAS', value: `${data.completed}/${data.totalActivities}`, detail: `${data.activityPercent}% completado`, color: C.green, bg: C.softGreen },
    { x: 390, title: 'EVALUACIÓN FINAL', value: data.finalScore === null ? 'Pendiente' : `${data.finalScore}/10`, detail: data.finalPercent === null ? 'Sin registro' : `${data.finalPercent}% de aciertos`, color: C.orange, bg: C.softOrange }
  ];
  cards.forEach(card => {
    rect(card.x, 527, 163, 78, card.bg, 9);
    rect(card.x, 527, 4, 78, card.color, 2);
    text(card.title, card.x + 13, 586, 7, C.muted, true);
    text(card.value, card.x + 13, 558, 21, C.ink, true);
    text(card.detail, card.x + 13, 541, 8, C.muted, false);
  });

  // Actividades
  section('Actividades prácticas', 499);
  text(`${data.completed} de ${data.totalActivities} actividades completadas`, 42, 476, 9, C.muted, false);
  const rowTop = 457;
  data.activities.forEach((activity, index) => {
    const y = rowTop - index * 22;
    if (index % 2 === 0) rect(42, y - 7, 511, 20, [0.975, 0.972, 0.985], 4);
    const done = Boolean(activity.done);
    rect(51, y - 1, 12, 12, done ? C.softGreen : C.softOrange, 4);
    text(done ? 'OK' : '!', 54, y + 2, 6, done ? C.green : C.orange, true);
    text(fit(activity.name, 73), 72, y + 1, 7.8, C.ink, false);
    text(done ? 'Completada' : 'Pendiente', 472, y + 1, 7, done ? C.green : C.orange, true);
  });

  // Evaluación y retroalimentación
  section('Evaluación final y retroalimentación', 267);
  rect(42, 197, 511, 55, C.dark, 8);
  text('CALIFICACIÓN FINAL', 57, 232, 8, [0.82, 0.80, 0.88], true);
  text(data.finalScore === null ? 'Pendiente' : `${data.finalScore} / 10`, 57, 207, 22, C.white, true);
  text(fit(data.feedback, 78), 190, 218, 9, C.white, false);
  text('Resultado obtenido en el cuestionario final.', 190, 202, 7.5, [0.82, 0.80, 0.88], false);

  // Comparación del aprendizaje con barras
  section('Comparación del aprendizaje', 176);
  text('Diagnóstico', 42, 151, 8, C.muted, true);
  text(data.diagnosticPercent === null ? '—' : `${data.diagnosticPercent}%`, 118, 151, 8, C.ink, true);
  rect(160, 148, 270, 7, [0.91, 0.90, 0.94], 3);
  if (data.diagnosticPercent !== null) rect(160, 148, 270 * clamp(data.diagnosticPercent) / 100, 7, C.lilac, 3);
  text('Evaluación final', 42, 130, 8, C.muted, true);
  text(data.finalPercent === null ? '—' : `${data.finalPercent}%`, 118, 130, 8, C.ink, true);
  rect(160, 127, 270, 7, [0.91, 0.90, 0.94], 3);
  if (data.finalPercent !== null) rect(160, 127, 270 * clamp(data.finalPercent) / 100, 7, C.green, 3);
  const difference = data.diagnosticPercent === null || data.finalPercent === null ? null : data.finalPercent - data.diagnosticPercent;
  const comparisonText = difference === null
    ? 'Completa ambas evaluaciones para comparar tu progreso.'
    : difference > 0 ? `Avance registrado: +${difference} puntos porcentuales.`
      : difference < 0 ? `Diferencia: ${difference} puntos porcentuales. Conviene reforzar los contenidos.`
        : 'Se mantuvo el mismo porcentaje entre ambas evaluaciones.';
  text(fit(comparisonText, 84), 42, 104, 8, C.ink, false);

  // Pie de página
  line(42, 72, 553, 72, C.line, 0.8);
  text('BLENDER DESDE CERO  |  INFORME GENERADO DESDE LA PLATAFORMA EDUCATIVA', 42, 55, 7, C.muted, true);
  text('Documento de seguimiento del aprendizaje', 42, 42, 7, C.muted, false);
  text('01', 535, 42, 8, C.orange, true);

  const stream = commands.join('\n');
  const objects = [];
  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objects[2] = '<< /Type /Pages /Kids [5 0 R] /Count 1 >>';
  objects[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
  objects[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
  objects[5] = '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents 6 0 R >>';
  objects[6] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`;
  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (let id = 1; id < objects.length; id++) {
    offsets[id] = pdf.length;
    pdf += `${id} 0 obj\n${objects[id]}\nendobj\n`;
  }
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
  for (let id = 1; id < objects.length; id++) pdf += `${String(offsets[id]).padStart(10, '0')} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  const blob = new Blob([pdf], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

const downloadButton = document.getElementById('downloadReport');
if (downloadButton) {
  downloadButton.addEventListener('click', () => {
    if (finalExamScore === null || !studentName || !studentCourse) {
      alert('Completa tu nombre, curso y evaluación final antes de descargar el informe.');
      return;
    }
    const completed = activityStatus.filter(Boolean).length;
    const feedback = finalExamScore >= 9 ? 'Excelente. Dominas los fundamentos de Blender.' : finalExamScore >= 7 ? 'Muy bien. Has comprendido los principales conceptos.' : finalExamScore >= 5 ? 'Debes reforzar algunos contenidos.' : 'Revisa los contenidos y vuelve a intentarlo.';
    const diagnosticPercent = diagnosticScore === null ? null : Math.round(diagnosticScore / 12 * 100);
    const finalPercent = finalExamScore === null ? null : finalExamScore * 10;
    const reportData = {
      name: studentName,
      course: studentCourse,
      date: new Date().toLocaleDateString('es-EC', { year: 'numeric', month: 'long', day: 'numeric' }),
      diagnostic: diagnosticScore,
      diagnosticPercent,
      completed,
      totalActivities: activityStatus.length,
      activityPercent: Math.round(completed / activityStatus.length * 100),
      finalScore: finalExamScore,
      finalPercent,
      feedback,
      activities: activityNames.map((name, index) => ({ name, done: Boolean(activityStatus[index]) }))
    };
    createStyledReportPDF(reportData, 'informe-resultados-blender.pdf');
  });
}

updateReport();
renderQuestion();
