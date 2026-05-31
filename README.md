# Dashboard Meteorológico Reactivo

Single Page Application desarrollada en Angular 17 (TypeScript)
para consultar el clima actual de cualquier ciudad del mundo. Incluye búsqueda
reactiva, historial de búsquedas, actualización automática en segundo plano y
una vista de detalle con métricas extendidas.

- Demo en vivo: _(URL de Vercel)_
- Repositorio: _(URL del repositorio)_

## Requisitos previos

- Node.js 18 o superior
- npm 9 o superior

La API Key de OpenWeatherMap ya viene incluida en el proyecto; más abajo se
explica esta decisión.

## Puesta en marcha

```bash
# 1. Instalar dependencias
npm install

# 2. Servidor de desarrollo
npm start            # http://localhost:4200

# 3. Build de producción
npm run build        # genera dist/dashboard-meteorologico
```

La aplicación ya incluye una API Key funcional en los archivos de entorno, así
que se puede iniciar sin configuración adicional.

### Sobre la API Key y los archivos de entorno

Los archivos `src/environments/environment.ts` y `environment.development.ts` se
suben al repositorio con la API Key incluida, de forma intencionada. El motivo es que la prueba pueda ejecutarse de inmediato. Y subir solo un archivo de ejemplo obligaría tener que crear una nueva clave y esperar a que se active antes de poder probar la aplicación.

Nota sobre la seguridad de la API Key: en las aplicaciones SPA, las claves siempre quedan expuestas en el navegador del usuario, por mucho que las oculte en el repo. La forma correcta de protegerla sería pasando las peticiones por un backend o un proxy intermedio. De todas formas, para mantener esta prueba lo más simple posible, dejé la clave en el frontend, ya que es una cuenta gratuita y restringida.

## Funcionalidades

- Búsqueda de ciudades reactiva, sin botón de envío, optimizada para no generar
  una petición por cada tecla.
- Visualización del clima actual: ciudad, temperatura, máxima/mínima y condición.
- Historial de las últimas cinco ciudades buscadas, accesible desde el header.
- Actualización automática del clima de la ciudad en pantalla cada 45 segundos.
- Vista de detalle en ruta separada con viento, humedad, presión y más métricas.
- Protección de rutas: el acceso por URL a una ciudad inexistente o a una ruta
  desconocida redirige al inicio con un aviso.
- Internacionalización de la interfaz y de las descripciones del clima.

## Arquitectura

El proyecto separa responsabilidades en tres capas:

```
src/app/
├── core/                  Lógica transversal (sin UI)
│   ├── models/            Contratos de datos (respuesta de la API y dominio)
│   ├── services/          Estado (clima, ajustes, notificaciones)
│   ├── interceptors/      Interceptor HTTP (credenciales y manejo de errores)
│   └── guards/            Protección de rutas
├── shared/                Reutilizable y transversal
│   ├── components/        Header y avisos (toast)
│   └── pipes/             Transformaciones para la vista
└── features/              Pantallas
    ├── dashboard/         Vista principal y sus componentes
    └── detail/            Vista de detalle
```

Los componentes de presentación reciben datos por `@Input` y emiten eventos por `@Output` y el `DashboardComponent` actúa como orquestador, coordinando la búsqueda y el polling. El estado vive en `WeatherService`, que es la fuente de verdad de la aplicación.

### RxJS y Signals

- **RxJS** gestiona los flujos asíncronos en el tiempo: la entrada del buscador,
  el polling, las peticiones HTTP y el cierre automático de los avisos.
- **Signals** mantienen el estado sincrónico que la vista consume: clima actual,
  historial, estado de la petición, idioma y el estado local de cada componente.

A nivel de arquitectura, la plantilla se renderiza consumiendo los signals del servicio, los cuales se alimentan directamente de los flujos de RxJS para optimizar la detección de cambios. Asimismo, para garantizar la estabilidad de la memoria, se implementó el operador takeUntilDestroyed en todas las suscripciones; esto asegura su correcta liberación al destruir el componente y previene fugas de memoria durante la navegación.

### Decisiones técnicas

**Control de asincronía:** La búsqueda y el polling se orquestan en una sola
cadena con `switchMap` anidado: al cambiar de ciudad se cancela el temporizador y
la petición de la anterior, y en cada refresco se cancela la petición previa si
seguía en curso. Así se evitan las condiciones de carrera, es decir, que una
respuesta lenta y obsoleta sobrescriba a la más reciente.

**Foto se adjunta en el pdf**

En la imagen se evidencia cómo actúa switchMap. El problema del race condition ya que aparece cuando se envían dos peticiones casi al mismo tiempo: si pido A y luego B, pero B responde más rápido, las respuestas llegan en desorden (B y después A). Sin control, la respuesta tardía de A sobrescribiría a B y mostraría la ciudad equivocada ese es el bug. Con switchMap se mitiga, porque al llegar una petición nueva cancela la anterior: la respuesta de A se descarta y nunca se procesa, así que siempre gana la última petición que se hace.

**Manejo centralizado de HTTP:** Un interceptor adjunta la API Key, las unidades
y el idioma a cada petición, y traduce los errores de la API a mensajes para el
usuario, de modo que la interfaz nunca recibe un error HTTP crudo.

**Protección de rutas.** La ruta de detalle está protegida por un guard que
valida que el identificador de ciudad sea numérico; ante un valor manipulado
redirige al inicio con un aviso. Ya dentro de la vista, el dato se resuelve desde
el estado o, si este se vació por una recarga de página, se recupera de la API
por su id. Una ruta comodín cubre cualquier URL desconocida, avisando y
redirigiendo también al inicio.

## Información extra sobre el proyecto

- Los identificadores (variables, funciones, clases, interfaces) están en
  inglés.
- Los comentarios del código están en español.

## Internacionalización

La aplicación está disponible en seis idiomas (español, inglés, portugués de
Brasil, francés, alemán e italiano). El idioma seleccionado controla tanto las
descripciones del clima que devuelve la API como los textos de la interfaz,
gestionados con `@ngx-translate`. La preferencia se conserva entre sesiones.

## Design System

### Línea gráfica

La paleta se inspira directamente en el propio tema de la aplicación: el cielo
al atardecer. Cuando el sol baja, el cielo pasa por una gama de corales, ámbares
y dorados sobre un fondo claro, y esos son los colores que estructuran la
interfaz. La elección conecta el contenido —datos del clima— con su
representación visual, en lugar de partir de una paleta arbitraria.

Quise que los colores nacieran del propio tema. Una app del clima me llevó al cielo, y el atardecer da una paleta cálida que además me diferencia del azul frío que usan casi todas las apps de clima.

### Paleta de colores

| Rol | Color | Uso |
|---|---|---|
| Primario (coral 500) | `#f95d34` | Acciones, acentos, íconos, temperatura máxima |
| Coral oscuro (700) | `#c13314` | Texto sobre fondos coral claros |
| Coral claro (100) | `#ffe6db` | Superficies y chips |
| Acento (amber 500) | `#f59e0b` | Sol, amanecer, atardecer, temperatura mínima |
| Fondo (cream) | `#fdf6ee` | Base de la aplicación |
| Texto (stone 800) | `#292524` | Titulares |
| Texto secundario (stone 500) | `#78716c` | Texto de apoyo |

El coral aporta calidez y energía; el ámbar refuerza la metáfora solar y crea un
degradado natural con el coral. Los neutros pertenecen a la familia `stone`
(grises cálidos) para mantener la coherencia de la paleta.

### Tipografía

- **Fraunces** (serif) para titulares, aportando carácter. Pesos 500 a 700.
- **Inter** (sans-serif) para datos y texto de interfaz, por su legibilidad en
  cifras. Pesos 400 a 800.

El peso indica el grosor del trazo en la escala estándar de 100 a 900: se usa el
peso normal (400) para el texto corriente y se sube hasta el extra-grueso (800)
en los datos más importantes, como la temperatura, según la jerarquía visual.

### Iconografía

Íconos vectoriales de la librería **Lucide**, registrando solo los utilizados
para mantener el bundle reducido. Las condiciones del clima se asignan a íconos
mediante un pipe propio.

### Forma y elevación

- Bordes redondeados generosos en tarjetas y botones.
- Sombras cálidas suaves para la elevación.
- Cabeceras de tarjeta con degradado coral a ámbar.

### Estados de interfaz

- Carga: esqueleto animado en la primera consulta; los refrescos automáticos no
  producen parpadeo.
- Error: mensaje claro y traducido, por ejemplo ciudad no encontrada o sin
  conexión.
- Vacío: invitación a buscar una ciudad.

## Responsividad

El diseño es responsive con un enfoque mobile-first usando los breakpoints de
Tailwind. Los estilos base aplican a móvil y los prefijos de breakpoint amplían
la presentación en pantallas mayores, sin media queries manuales. Los ajustes
principales por tamaño de pantalla son:

- El header reduce el espacio en móvil: el nombre de la marca y las etiquetas de
  los botones de historial e idioma se ocultan y quedan solo los íconos.
- Los tamaños tipográficos grandes, como la temperatura, escalan según el ancho.
- Los menús desplegables ajustan su anchura para no desbordar la pantalla.
- Las cuadrículas de métricas pasan de dos columnas en móvil a tres en
  escritorio.
- En la tarjeta, las acciones se apilan en vertical en móvil y se alinean en
  horizontal en pantallas mayores.

## Capturas

**Fotos en el pdf**

## Stack

Angular 17 · TypeScript · RxJS · Signals · Tailwind CSS · Lucide
· ngx-translate · OpenWeatherMap API.

## Despliegue

El build de producción usa carga diferida por ruta. El despliegue en Vercel
incluye un *rewrite* SPA (`vercel.json`) para que las rutas funcionen al recargar
la página.

## Notas de la prueba

**¿Qué fue lo que más te interesó de esta prueba técnica?**

R// El reto de hacer la búsqueda reactiva y el polling en una sola cadena de
RxJS. Me resulto interesante diseñar el flujo de modo que un mismo switchMap
resolviera dos problemas a la vez. Tanto cancelar el polling de la ciudad anterior y
descartar respuestas obsoletas. 

**¿Cuál fue tu mayor reto técnico al desarrollarla y cómo lo resolviste?**

R// El mayor reto fue que el refresco automático cada 45 segundos no se solapara con la búsqueda y pasara en segundo plano, sin mostrar pantalla de carga. Lo resolví con dos switchMap anidados y una bandera que distingue la primera carga de los refrescos silenciosos. Agregue un catchError dentro del polling para que un fallo no corte el temporizador y takeUntilDestroyed para limpiar todo al salir de la vista.
