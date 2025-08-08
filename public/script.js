function cargarUsuarios() {
  fetch('/api/usuarios')
    .then(res => res.json())
    .then(data => {
      const tbody = document.querySelector('#usuarios-table tbody');
      tbody.innerHTML = '';
      data.forEach(usuario => {
        const fila = document.createElement('tr');
        fila.innerHTML = `
          <td>${usuario.ID}</td>
          <td>${usuario.Nombre}</td>
          <td>${usuario.Unidades ?? 0}</td>
          <td>
            <button onclick="editarUsuario(${usuario.ID}, '${usuario.Nombre}', ${usuario.Unidades ?? 0})">Editar</button>
            <button onclick="borrarUsuario(${usuario.ID})">Borrar</button>
          </td>
        `;
        tbody.appendChild(fila);
      });
    });
}

document.getElementById('usuario-form').addEventListener('submit', function(e) {
  e.preventDefault();
  const id = document.getElementById('usuario-id').value;
  const Nombre = document.getElementById('nombre').value;
  const Unidades = parseInt(document.getElementById('unidades').value);

  const usuario = { Nombre, Unidades };
  const url = id ? `/api/usuarios/${id}` : '/api/usuarios';
  const method = id ? 'PUT' : 'POST';

  fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(usuario)
  })
  .then(res => res.json())
  .then(() => {
    alert(`Usuario ${id ? 'modificado' : 'agregado'} correctamente`);
    document.getElementById('usuario-form').reset();
    document.getElementById('usuario-id').value = '';
    cargarUsuarios();
  });
});

function editarUsuario(id, nombre, unidades) {
  document.getElementById('usuario-id').value = id;
  document.getElementById('nombre').value = nombre;
  document.getElementById('unidades').value = unidades;
}

function borrarUsuario(id) {
  if (!confirm('¿Seguro que quieres borrar este usuario?')) return;
  fetch(`/api/usuarios/${id}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' }
  })
  .then(res => res.json())
  .then(data => {
    alert(data.mensaje || 'Usuario borrado');
    cargarUsuarios();
  });
}

cargarUsuarios();
