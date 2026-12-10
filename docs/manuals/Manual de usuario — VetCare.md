# Manual de usuario — VetCare

José Amaya · Fabian Cáceres · Santiago García · Gian Gómez — 10 de diciembre de 2026

## 1. ¿Qué es VetCare?

VetCare es una aplicación web para la gestión de mascotas (pacientes) de una clínica veterinaria. Desde el navegador, el veterinario puede:

- Ver, buscar, registrar, editar y eliminar mascotas con su dueño, raza y especie.
- Consultar un resumen de la clínica en la pantalla de inicio.
- Revisar cuatro reportes: citas programadas, mascotas activas sin vacunas, mascotas por especie y razas más frecuentes.
- Pedir ayuda a Patitas, el asistente de la aplicación.

Este manual explica paso a paso cómo usar cada pantalla. No necesitas conocimientos técnicos.

### Qué necesitas para usarla

- Un navegador actual (Chrome, Edge, Firefox o Safari) y conexión al servidor de la aplicación.
- La dirección de la aplicación. Cuando se ejecuta en el computador del equipo es http://localhost:5500.
- Ser un veterinario activo de la clínica: tu **correo** y tu **tarjeta profesional** son tu usuario y tu contraseña.

## 2. Ingresar a la aplicación

1. Abre la dirección de la aplicación. Si no has ingresado, aparece la pantalla **Iniciar sesión**.
2. En **Correo** escribe tu correo de veterinario (por ejemplo, nombre@vetcare.com.co).
3. En **Contraseña** escribe tu número de tarjeta profesional (por ejemplo, MV-12345). El campo tiene un botón con forma de ojo para mostrar u ocultar lo que escribes.
4. Pulsa **Ingresar**.

Si los datos son correctos, llegas a la pantalla de **Inicio**.

**Cuenta de prueba** (datos ficticios de demostración): correo diego.gomez@vetcare.com.co y contraseña MV-14309 (Diego Gómez Muñoz, Medicina general). No importa si escribes en mayúsculas o minúsculas.

**Mensajes que puedes ver**

| Mensaje | Qué significa | Qué hacer |
| :-- | :-- | :-- |
| Escriba su correo. | Dejaste el correo vacío. | Escríbelo. |
| El correo no es válido. | El correo no tiene formato de correo. | Revisa que tenga @ y dominio. |
| Escriba su contraseña. | Dejaste la contraseña vacía. | Escribe tu tarjeta profesional. |
| Correo o contraseña incorrectos | Los datos no coinciden con un veterinario activo. | Revisa ambos datos; si sigues sin entrar, consulta con el administrador. |

Importante: este ingreso es de demostración. La aplicación no guarda contraseñas: solo comprueba que el correo y la tarjeta profesional pertenezcan a un veterinario activo.

### Cerrar sesión

En la barra lateral, junto a tu nombre, está el botón de **Cerrar sesión**. Tu sesión solo vale en la pestaña donde ingresaste: si cierras la pestaña o el navegador, tendrás que ingresar de nuevo.

## 3. Cómo moverte por la aplicación

En el menú principal encuentras cuatro opciones:

| Opción | Para qué sirve |
| :-- | :-- |
| Inicio | Resumen de la clínica y accesos rápidos. |
| Mascotas | Listado con búsqueda, edición y eliminación. |
| Registrar | Formulario para agregar una mascota nueva. |
| Reportes | Los cuatro reportes de la clínica. |

Otras ayudas siempre disponibles:

- **Cambiar tema:** el botón del menú alterna entre tema claro y oscuro. La aplicación recuerda tu elección en ese navegador.
- **Patitas:** el perrito de la esquina inferior abre el asistente (ver sección 8).
- **Tu nombre** aparece en la barra lateral con tus iniciales.

## 4. Pantalla de Inicio

Muestra un resumen con cuatro indicadores:

- **Mascotas registradas:** total de mascotas. Al pulsarlo vas al listado.
- **Dueños:** total de clientes registrados.
- **Citas programadas:** citas con estado Programada. Al pulsarlo vas al reporte 1.
- **Activas sin vacunas:** mascotas activas que no tienen ninguna vacuna registrada. Al pulsarlo vas al reporte 2.

Con los datos de ejemplo del proyecto los indicadores muestran 85 mascotas, 60 dueños, 13 citas programadas y 20 mascotas activas sin vacunas.

Más abajo hay un gráfico de **Mascotas activas por especie** (pasa el cursor o toca una barra para ver el peso promedio) y los **Accesos rápidos** para registrar una mascota, buscar una mascota o abrir los reportes. En la parte superior, los botones **Ver mascotas** y **Registrar mascota** llevan directo a esas pantallas.

Si un indicador muestra un guion (—), ese dato no se pudo cargar en ese momento; los demás siguen funcionando.

## 5. Mascotas: ver y buscar

En **Mascotas** aparece una tabla con las columnas **Mascota, Dueño, Raza, Especie, Sexo y Estado**. Debajo del nombre de cada mascota se muestra su número (ID). El estado se marca como **Activa** o **Inactiva**.

### Buscar

Escribe en el cuadro de búsqueda (Buscar por mascota, dueño, raza o especie...). La tabla se filtra mientras escribes, con una breve pausa. No importa si usas mayúsculas o minúsculas, y basta con escribir una parte del texto. Por ejemplo, luna encuentra a todas las mascotas llamadas Luna, y gato muestra los gatos.

Si no hay coincidencias, el pie de la tabla indica **Sin resultados**.

### Cambiar cuántas filas ves

El selector de tamaño de página permite ver 10, 20 o 50 mascotas por página. Para moverte entre páginas usa la paginación de la parte inferior, que también indica qué filas estás viendo.

### Actualizar

El botón **Actualizar** vuelve a pedir el listado a la base de datos, útil si otra persona agregó o cambió mascotas.

## 6. Registrar una mascota nueva

1. Pulsa **Nueva mascota** en el listado, **Registrar** en el menú o **Registrar mascota** en Inicio.
2. Completa el formulario. Los campos con asterisco (\*) son obligatorios.
3. Pulsa **Guardar**. Si prefieres no guardar, pulsa **Cancelar**.

### Campos del formulario

| Campo | Obligatorio | Regla |
| :-- | :-- | :-- |
| Nombre de la mascota | Sí | Máximo 60 caracteres. |
| Dueño | Sí | Se elige de una lista de clientes ya registrados. |
| Raza | Sí | Se elige de una lista; la especie queda definida por la raza. |
| Sexo | Sí | Macho o Hembra. |
| Fecha de nacimiento | No | No puede ser una fecha futura. |
| Peso (kg) | No | Mayor que 0, hasta 999.99 y con máximo 2 decimales (por ejemplo, 4.5). |
| Color | No | Máximo 40 caracteres. |
| Mascota activa | No | Interruptor que viene activado. |

A un lado del formulario hay una **Vista previa de la ficha** que se va armando con lo que escribes.

Los campos se revisan al salir de cada uno. Si algo está mal, aparece un mensaje en rojo debajo del campo, por ejemplo: El nombre es obligatorio., Seleccione el dueño. o La fecha de nacimiento no puede ser futura. Al pulsar Guardar con errores, verás Revise los campos marcados en rojo.

Cuando se guarda correctamente, la aplicación muestra el mensaje de éxito y vuelve al listado.

Nota: la lista de dueños solo incluye clientes que ya existen. Si el dueño de tu paciente no aparece, debe registrarse primero en la clínica (esta versión de la aplicación no incluye una pantalla para crear clientes).

## 7. Editar y eliminar una mascota

### Editar

1. En el listado, pulsa el botón de **Editar** (lápiz) de la fila de la mascota.
2. El formulario se abre con el título **Editar mascota** y sus datos ya cargados.
3. Cambia lo que necesites y pulsa **Guardar**. Se aplican las mismas reglas de la sección 6.

Si quieres que una mascota deje de aparecer como activa sin borrarla, edítala y desactiva el interruptor **Mascota activa**. Así queda como Inactiva y conserva todo su historial.

### Eliminar

1. En el listado, pulsa el botón de **Eliminar** (papelera) de la fila.
2. Aparece una ventana de confirmación: Vas a eliminar a «nombre». Esta acción no se puede deshacer.
3. Pulsa **Sí, eliminar** para confirmar o **Cancelar** para volver.

La aplicación **no permite eliminar una mascota que tenga citas o vacunas registradas**: protege el historial clínico. En ese caso verás el mensaje *No se puede eliminar: la mascota tiene citas o vacunas registradas*. Si solo quieres sacarla de la lista de activas, usa la opción de desactivarla descrita arriba.

## 8. Reportes

En **Reportes** hay cuatro consultas ya preparadas. Cada una muestra la pregunta que responde y cuántas filas devolvió.

| Reporte | Pregunta que responde | Columnas |
| :-- | :-- | :-- |
| 1. Citas programadas | ¿Qué citas están programadas, de qué mascota, con qué veterinario y a qué teléfono se llama al dueño para confirmarlas? | Cita, Fecha y hora, Mascota, Dueño, Teléfono dueño, Veterinario, Motivo |
| 2. Mascotas activas sin vacunas | ¿Qué mascotas activas no tienen ninguna vacuna y quién es su dueño? | ID, Mascota, Dueño, Teléfono dueño |
| 3. Mascotas activas por especie | ¿Cuántas mascotas activas hay de cada especie y cuál es su peso promedio, mínimo y máximo? | Especie, Total mascotas, Peso promedio, mínimo y máximo (kg) |
| 4. Razas más frecuentes | ¿Qué razas tienen más de 4 mascotas activas y cuál es su peso promedio? | Raza, Especie, Total mascotas, Peso promedio (kg) |

Los reportes 3 y 4 se pueden ver como **Gráfico** o como **Tabla** con los botones que aparecen arriba a la derecha de cada uno. Desde Inicio puedes saltar directo a un reporte con los indicadores y el gráfico.

Uso típico: el reporte 1 sirve para llamar a los dueños y confirmar las citas; el reporte 2, para contactar a los dueños de mascotas que aún no tienen vacunas.

## 9. Asistente Patitas

Patitas es el asistente de VetCare. No es inteligencia artificial: es un ayudante con botones y palabras clave que consulta los mismos datos de la aplicación. Aparece como un perrito en la esquina inferior; al tocarlo se abre el chat.

**Botones del asistente**

- **Mis citas:** tus citas programadas (solo las del veterinario que ingresó), con mascota, dueño, teléfono y motivo.
- **Buscar mascota:** te pide un texto y busca igual que el listado.
- **Citas de la clínica:** las citas programadas de toda la clínica.
- **Sin vacunas:** mascotas activas sin vacunas.
- **Registrar:** te lleva al formulario de nueva mascota.
- **¿Por qué no puedo eliminar?:** explica la regla de las citas y vacunas.
- **Un consejo:** muestra un consejo breve.

También puedes escribir. Patitas reconoce palabras como hola, gracias, mis citas, cita, vacuna, registrar, eliminar, consejo y ayuda. Si escribes cualquier otra cosa, la toma como el nombre de una mascota (o dueño, raza o especie) y la busca. El botón de menú del chat vuelve a mostrar las opciones.

## 10. Problemas frecuentes

| Situación | Causa probable | Qué hacer |
| :-- | :-- | :-- |
| Al abrir una pantalla vuelve a Iniciar sesión | No hay sesión: cerraste la pestaña o la sesión. | Ingresa de nuevo. |
| Correo o contraseña incorrectos | Datos mal escritos o veterinario inactivo. | Revisa correo y tarjeta profesional (formato MV-12345). |
| No se pudo cargar el listado | El servidor no responde. | Pulsa Actualizar; si persiste, avisa al equipo técnico. |
| No se puede eliminar: la mascota tiene citas o vacunas registradas | La mascota tiene historial clínico. | Desactívala con Editar en lugar de eliminarla. |
| El dueño o la raza seleccionados no existen | El dato elegido ya no existe en la base. | Recarga la página y elige de nuevo. |
| Revise los campos marcados en rojo | Hay campos obligatorios vacíos o inválidos. | Corrige cada campo según su mensaje. |
| Un indicador de Inicio muestra — | Ese dato no se pudo cargar. | Recarga la página. |
| No encuentro una mascota | Escribiste el texto completo y no coincide. | Escribe solo una parte del nombre, del dueño, la raza o la especie. |

## 11. Preguntas rápidas

**¿Puedo recuperar una mascota eliminada?** No. La eliminación es definitiva; por eso se pide confirmación.

**¿Quién puede entrar?** Solo veterinarios activos de la clínica.

**¿Los datos que veo son reales?** En la versión del proyecto son datos ficticios de demostración.

**¿Puedo usar la aplicación en el celular?** Sí; las pantallas se adaptan a pantallas pequeñas.
