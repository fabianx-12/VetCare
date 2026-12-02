const notFound = (req, res) => {
  res.status(404).json({
    error: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
  });
};

// Manejo centralizado de errores (incluye códigos frecuentes de PostgreSQL)
const errorHandler = (err, req, res, _next) => {
  console.error(err.message);

  if (err.code === '23505') {
    return res.status(409).json({
      error: 'Ya existe un registro con ese valor único',
    });
  }

  if (err.code === '23503') {
    return res.status(409).json({
      error: 'No se puede completar la operación porque tiene registros relacionados',
    });
  }

  if (err.code === '23514' || err.code === '22P02') {
    return res.status(400).json({
      error: 'Los datos enviados no cumplen con el formato o restricciones válidas',
    });
  }

  return res.status(err.status || 500).json({
    error: err.publicMessage || 'Error interno del servidor',
  });
};

module.exports = {
  notFound,
  errorHandler,
};
