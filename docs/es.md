# Google Photos

Muestre sus fotos de Google Photos como presentación en el panel de Gladys.

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **Google Photos** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

La integración habla con Google Photos a través de la nube, con sus propias credenciales de Google:

1. En la [consola de Google Cloud](https://console.cloud.google.com/apis/library/photoslibrary.googleapis.com), cree un proyecto, active la **Photos Library API** y cree un cliente OAuth.
2. Obtenga un token de actualización para el scope `photoslibrary.readonly`.
3. En la pestaña **Configuración**, introduzca el ID de cliente, el secreto de cliente y el token de actualización. Opcional: el ID de un álbum (vacío = toda la biblioteca), el intervalo entre dos fotos (minutos) y el orden aleatorio.
4. Guarde y pulse **Probar la conexión**: se muestra el número de fotos encontradas.

Nota: Google limita lo que la Library API puede leer en las aplicaciones recientes. Si no se encuentra ninguna foto, revise el scope y los ajustes de su proyecto.

## Uso

- Aparece un dispositivo **Google Photos** (tipo cámara) en Gladys: su imagen es la foto actual. La presentación avanza en cada intervalo.
- Añada el widget **Presentación de fotos** a un panel, con un botón **Foto siguiente**.

## Escenas y paneles

- Disparador **Foto cambiada**: se activa cada vez que la presentación avanza sola. Filtro por nombre de archivo; las variables `filename` y `creation_time` están disponibles en la escena.
- Acción **Mostrar la foto siguiente**: avanza la presentación ahora y devuelve `filename` y `creation_time`.
- Widget **Presentación de fotos**: foto actual, nombre del archivo y botón **Foto siguiente**.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad de Gladys](https://community.gladysassistant.com) o abra una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-google-photos/issues).
