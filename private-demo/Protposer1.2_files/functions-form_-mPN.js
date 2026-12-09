
// almacenar último input del usuario (por si repite estructura en el input)
// var oldInput;

// Obtener elementos del DOM

// primer bloque form


const registerLink = document.getElementById('registerLink');
const contactLink = document.getElementById('contactLink');

const formProteins = document.getElementById('proteins');
const inputStructure = document.getElementById('inputStructure');
const nameInput = document.getElementById('jobname');
const pdbInput = document.getElementById('pdb');
const afInput = document.getElementById('alphafold');
const fileInput = document.getElementById('fileToUpload');
const hiddenChain = document.getElementById('chain'); // El input oculto que quieres actualizar
const chainInput1 = document.getElementById('commonChain1');
const chainInput2 = document.getElementById('commonChain2');
const chainInput3 = document.getElementById('commonChain3');
const emaiInput = document.getElementById('email');
const licenseInput = document.getElementById('license');
const btnFetch = document.getElementById('btn-fetch');
const checkWarning = document.getElementById('check-warning');
const radioFile = document.getElementById('radioFile');
const radioPdb = document.getElementById('radioPdb');
const radioAF = document.getElementById('radioAF');
const checkPdb = document.getElementById('check-pdb');
const checkAF = document.getElementById('check-af');

const developer = document.getElementById('developer');


const formRegister = document.getElementById('register');
const inputRegister = document.getElementById('inputRegister');
const launchPdb = document.getElementById('launchPdb');
const launchFail = document.getElementById('launchFail');
const infoRegister = document.getElementById('infoRegister');

const btnRegister = document.getElementById('btn-register');
// const btnRestart = document.getElementById('btn-restart');
const btnNewJob = document.getElementById('btn-newjob');
const btnNewTry = document.getElementById('btn-newtry');


// Asigna el mismo event listener a ambos botones
// btnRestart.addEventListener('click', handleButtonClick);
btnNewJob.addEventListener('click', handleButtonClick);
btnNewTry.addEventListener('click', handleButtonClick);


// tooltip bootstrap

var tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'))
var tooltipList = tooltipTriggerList.map(function (tooltipTriggerEl) {
  return new bootstrap.Tooltip(tooltipTriggerEl)
});


registerLink.addEventListener('click', function(e) {
    resetForm('register');
    btnRegister.classList.remove('d-none');
    inputRegister.classList.remove('d-none');
    infoRegister.classList.add('d-none');
});


function handleRadioChange() {
  if (radioPdb.checked) {
    pdbInput.disabled = false;
    chainInput1.disabled = false;
    afInput.disabled = true;
    fileInput.disabled = true;
    chainInput2.disabled = true;
    chainInput3.disabled = true;
    fileInput.value = "";
    afInput.value = "";
    chainInput2.value = "";
    chainInput3.value = "";
    hiddenChain.value = "";    
  }
  if (radioAF.checked) {
    afInput.disabled = false;
    chainInput2.disabled = false;
    fileInput.disabled = true;    
    pdbInput.disabled = true;
    chainInput1.disabled = true;
    chainInput3.disabled = true; 
    pdbInput.value = "";
    fileInput.value = "";
    chainInput1.value = "";
    chainInput3.value = "";
    hiddenChain.value = "";       
    checkAF.classList.add('d-none');
  }     
  if (radioFile.checked) {
    fileInput.disabled = false;    
    chainInput3.disabled = false;
    afInput.disabled = true;
    pdbInput.disabled = true;
    chainInput1.disabled = true;
    chainInput2.disabled = true;  
    pdbInput.value = "";
    afInput.value = "";
    chainInput1.value = "";
    chainInput2.value = "";    
    hiddenChain.value = "";
    checkPdb.classList.add('d-none');      
  }

}

  radioFile.addEventListener('change', handleRadioChange);
  radioPdb.addEventListener('change', handleRadioChange);
  radioAF.addEventListener('change', handleRadioChange);

  // Inicializa el estado al cargar la página
  handleRadioChange();


fileInput.addEventListener("change", function(event) {   
  // btnFetch.disabled = false;

  if (fileInput.files.length) {
    
      const userFile = fileInput.files[0];
      const fullFile = userFile.name;
      const nameFile= fullFile.split('.')[0];
      const extension = fullFile.split('.')[1];

      // if (!/^[a-zA-Z0-9_.-]+$/.test(nombreArchivo)) {
      if (!/^[a-zA-Z0-9]+$/.test(nameFile)) {
        alert('The file name cannot contain spaces or special characters');
        fileInput.value = ''; // Limpia el campo input file          
      }
      else if (extension !== 'pdb' && extension !== 'ent') {
        alert('Only files with the .pdb extensions are allowed');
        fileInput.value = ''; // Limpia el campo input file        
      }
      else{
        // alert(userFile.name);
        // enviarDatos(new FormData(document.getElementById('proteins')), fileInput);
      }
  }      
});  


// Selecciona todos los inputs necesarios, incluyendo el input de archivo
const inputs = [pdbInput, afInput, nameInput, chainInput1, chainInput2, chainInput3, emaiInput, licenseInput, fileInput];

// Añade el evento 'input' a cada input relevante
inputs.forEach(input => {
  input.addEventListener('input', function() {
    if (input.type !== 'radio') {
      disableFetch();
    }
  });
});

// Añade también el evento 'change' para el campo de tipo archivo
fileInput.addEventListener('change', disableFetch);

function disableFetch() {
  const isPdbValid = pdbInput.value.length >= 4;
  const isAFValid = afInput.value.length >= 4;
  const isFileValid = fileInput.files.length > 0;  // Verifica si un archivo ha sido seleccionado
  // const isChainValid = chainInput.value.length === 1;
  const isChainValid = [chainInput1, chainInput2, chainInput3].some(input => input.value.length === 1);
  const isNameValid = nameInput.value.length >= 1;
  const isEmailValid = emaiInput.value.length >= 1;
  const isLicenseValid = licenseInput.value.length >= 1;

  // Habilita el botón solo si todos los campos son válidos, y si al menos uno entre el pdbInput y el archivo está relleno
  btnFetch.disabled = !(isChainValid && isNameValid && isEmailValid && isLicenseValid && (isPdbValid || isFileValid || isAFValid));
}


// Selecciona específicamente los inputs chainInput1, chainInput2, y chainInput3
const chainInputs = [chainInput1, chainInput2, chainInput3];

// Añade el evento 'input' solo a los chainInputs
chainInputs.forEach(input => {
  input.addEventListener('input', function() {
    // Solo si el valor tiene un carácter (longitud 1), actualizar el hidden chain
    if (input.value.length === 1) {
      hiddenChain.value = input.value
    }
  });
});


document.getElementById('proteins').addEventListener('submit', function(e) {
  e.preventDefault(); // Evita que la página se recargue
  var formJob = new FormData(this); // Obtiene los datos del formulario
  launchJob(formJob); // Llama a la función que enviará los datos al servidor    
});

function launchJob(formJob) {
  // console.log("launchJob");

  const job_name = jobname.value;
  const job_pdb = pdb.value;
  const job_af = alphafold.value;
  const job_chain = chain.value;
  const job_email = email.value;
  const job_input = fileInput.value;

  const requestData = {
    jobname: job_name,
    pdb: job_pdb,
    alphafold: job_af,
    input: job_input,
    chain: job_chain,
    email: job_email
  };

  if (radioPdb.checked) {

    const regexPdb = /^[a-zA-Z0-9]{4}$/;

    if (regexPdb.test(job_pdb)) {  
      postJob(formJob);
      checkPdb.classList.add('d-none');
    }          
    else{
      // TODO monstrar mensaje en el input
      // console.log("No se encontró el patrón deseado en la cadena.");
      checkPdb.classList.remove('d-none');
    }
  }

//   if (radioAF.checked) {
//    const regexAft = /^AF-[A-Za-z0-9-]+$/i;
//
//    if (regexAft.test(job_af)) {  
//       const url = 'https://alphafold.ebi.ac.uk/files/'+ job_af +'-model_v6.pdb';
// 
//       fetch(url, { method: 'HEAD' })
   //        .then(response => {
//               if (response.ok) {
//                   postJob(formJob);
//                   checkAF.classList.add('d-none');
//               } else {                  
//                   checkAF.classList.remove('d-none');      
//               }
//           })
//           .catch(error => {
//               console.error('Error al comprobar el fichero:', error);
//               checkAF.classList.remove('d-none');      
//           });
//     }     
//     else{
//       // TODO monstrar mensaje en el input
//       // console.log("No se encontró el patrón deseado en la cadena.");
//       checkAF.classList.remove('d-none');
// 
//     }
//   }    
//   // Caso de que usuario suba pdb
//   if (radioFile.checked) {
//     postJob(formJob);
//   }
// }
  if (radioAF.checked) {
      const regexAft = /^AF-[A-Za-z0-9-]+$/i;
      // Capturamos el elemento del error del HTML (id="check-af") para evitar errores de variables no definidas
      const checkAF = document.getElementById('check-af');

      if (regexAft.test(job_af)) {  
        // El formato está bien escrito. Enviamos el trabajo directamente al servidor.
        postJob(formJob);
      
        if (checkAF) {
          checkAF.classList.add('d-none');
        }
      }     
      else{
        // TODO monstrar mensaje en el input
        // El formato es incorrecto, mostramos el aviso visual
        if (checkAF) {
          checkAF.classList.remove('d-none');
        }
      }
    }    
    // Caso de que usuario suba pdb
    if (radioFile.checked) {
      postJob(formJob);
    }
  }



function postJob(formJob) {
  fetch('core/Programs/scripts/job_new_server.php', {
    method: 'POST',
    body: formJob // Datos del formulario
  })  
  .then(response => {
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  })
  .then(data => {
    // console.log(data);

    if (data.status === 'success' || data.status === 'upload') {
      // disableFormInputs('proteins');
      checkWarning.classList.add('d-none');  
      inputStructure.classList.add('d-none');
      launchFail.classList.add('d-none');
      launchPdb.classList.remove('d-none');
      
      document.querySelector("#launchPdb .card-body ul li:nth-child(1) span").textContent = data.bd_id;
      document.querySelector("#launchPdb .card-body ul li:nth-child(2) span").textContent = data.jobname;
      if (data.pdb) {document.querySelector("#launchPdb .card-body ul li:nth-child(3) span").textContent = data.pdb;}
      if (data.alphafold) {document.querySelector("#launchPdb .card-body ul li:nth-child(3) span").textContent = data.alphafold;}
      if (data.fileInput) {document.querySelector("#launchPdb .card-body ul li:nth-child(3) span").textContent = data.fileInput;}
      document.querySelector("#launchPdb .card-body ul li:nth-child(4) span").textContent = data.chain;
      document.querySelector("#launchPdb .card-body ul li:nth-child(5) span").textContent = data.email;

    } else if (data.status === 'license') {
      alert("Please check email and license combination. \n\nIf you don't have one, please register to get your free academic license now or contact for a commercial use of Protposer");
      checkWarning.classList.remove('d-none');          
    } else {
      checkWarning.classList.add('d-none');  
      enableFormInputs('proteins');
      launchPdb.classList.add('d-none');
      inputStructure.classList.add('d-none');
      launchFail.classList.remove('d-none');
      document.querySelector("#launchFail h6 + p").textContent = data.status;
    }
  })
  .catch(error => {        
    enableFormInputs('proteins');
    resetForm('proteins');
    launchPdb.classList.add('d-none');
    inputStructure.classList.add('d-none');
    launchFail.classList.remove('d-none');
  });
}

function enableFormInputs(formId) {
  const form = document.getElementById(formId);
  if (form) {
    const inputs = form.querySelectorAll('input, button, textarea, select');
    inputs.forEach(function(input) {
      input.disabled = false;
    });
  } else {
    // console.log("Formulario no encontrado.");
  }
}

function disableFormInputs(formId) {
  const form = document.getElementById(formId);
  if (form) {
    const inputs = form.querySelectorAll('input, button, textarea, select');
    inputs.forEach(function(input) {
      input.disabled = true;
    });
  } else {
    // console.log("Formulario no encontrado.");
  }
}

// function resetForm(formId) {
//   const form = document.getElementById(formId);
//   if (form) {
//     form.reset();
//   } else {
//     // console.log("Formulario no encontrado.");
//   }
// }

function resetForm(formId) {
  const form = document.getElementById(formId);
  if (form) {
    form.reset();
  }

  // Si se resetea el formulario de proteínas, restauramos la interfaz completa
  if (formId === 'proteins') {
    // 1. Volver a mostrar el formulario y ocultar los mensajes de resultado
    document.getElementById('inputStructure').classList.remove('d-none');
    document.getElementById('launchPdb').classList.add('d-none');
    document.getElementById('launchFail').classList.add('d-none');

    // 2. Bloquear de nuevo el botón Fetch hasta que el usuario rellene los campos
    document.getElementById('btn-fetch').disabled = true;

    // 3. Restaurar la opción por defecto (PDB habilitado, AlphaFold y File bloqueados)
    document.getElementById('radioPdb').checked = true;

    document.getElementById('pdb').disabled = false;
    document.getElementById('commonChain1').disabled = false;

    document.getElementById('alphafold').disabled = true;
    document.getElementById('commonChain2').disabled = true;

    document.getElementById('fileToUpload').disabled = true;
    document.getElementById('commonChain3').disabled = true;
  }
}

document.getElementById('register').addEventListener('submit', function(e) {
  e.preventDefault(); // Evita que la página se recargue
  var formRegister = new FormData(this); // Obtiene los datos del formulario
  postRegister(formRegister); // Llama a la función que enviará los datos al servidor    
});


function postRegister(formRegister) {
  fetch('modules/register.php', {
    method: 'POST',
    body: formRegister // Datos del formulario
  })  
  .then(response => {
      // Verifica si el código de estado HTTP es exitoso
      if (!response.ok) {
          // Si no es exitoso, lanza un error que será capturado en el catch
          throw new Error(`HTTP error! status: ${response.status}`);
      }
      // Si es exitoso, procesa la respuesta como JSON
      return response.json();
  })
  .then(data => {
    // console.log(data);   
    
    if (data.status === 'registered') {              
        document.querySelector("#infoRegister p").textContent = "You will shortly receive an email with your license code.";
    } 
    else if (data.status === 'duplicated') {
        document.querySelector("#infoRegister p").textContent = "You have a license registered with this email.";
    } 
    else {
        document.querySelector("#infoRegister p").textContent = "Register proccess problem. Contact Admin.";      
    }

    resetForm('register');
    btnRegister.classList.add('d-none');
    infoRegister.classList.remove('d-none');


  })
  .finally(() => {
      inputRegister.classList.add('d-none');

  }) 
  .catch(error => {        
    resetForm('register');
    document.querySelector("#infoRegister p").textContent = "Register proccess problem. Contact Admin.";
    infoRegister.classList.remove('d-none');
  });
}


function handleButtonClick() {
      infoRegister.classList.add('d-none');
      // formRegister.classList.add('d-none');  
      inputRegister.classList.remove('d-none');
      formProteins.classList.remove('d-none');
      inputStructure.classList.remove('d-none');
      checkPdb.classList.add('d-none');
      checkAF.classList.add('d-none');

      launchPdb.classList.add('d-none');
      launchFail.classList.add('d-none');
}


// Las siguientes dos funciones me las ha dado Gemini para que el botón de Fetch
// aparezca en verde cuando se llega al paso 6 del demo
// No las he revisado, pero ahora funciona el botón.

function animarEscritura(elemento, texto, callback) {
  if (!elemento || !texto) { if (callback) callback(); return; }
  
  // Cancelar cualquier animación anterior que siga ejecutándose
  if (timerEscritura) clearInterval(timerEscritura);

  elemento.value = "";
  elemento.focus();
  let i = 0;

  timerEscritura = setInterval(() => {
    elemento.value += texto[i];

    // 👇 ADD THIS LINE: Notifies functions-form.js that the input value changed
    elemento.dispatchEvent(new Event('input', { bubbles: true }));

    i++;
    if (i >= texto.length) {
      clearInterval(timerEscritura);
      timerEscritura = null;
      setTimeout(callback, 200);
    }
  }, 60);
}

function mostrarTooltipPaso(indice) {
  if (indice >= pasosDemo.length) return;
  const paso = pasosDemo[indice];
  document.getElementById('tooltip-title').innerText = paso.title;
  document.getElementById('tooltip-desc').innerText = paso.desc;
  document.getElementById('tooltip-btn').innerText = (indice === pasosDemo.length - 1) ? "Submit Job ▶" : "Next ▶";
  document.getElementById('tooltip-btn').disabled = false;

  // 👇 ADD THIS BLOCK: Forces the fetch button to enable and turn green on Step 6
  if (paso.elementId === 'btn-fetch') {
    const fetchBtn = document.getElementById('btn-fetch');
    if (fetchBtn) fetchBtn.removeAttribute('disabled');
  }

  posicionarTooltip(paso.elementId, paso.position);
}

