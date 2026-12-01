// Redondea a 2 decimales
function redondear(numero) {
    return Math.round(numero * 100) / 100;
}

// Calcula los totales y promedios de una lista de resultados
function calcularEstadisticas(resultados) {
    const total = resultados.length;

    if (total === 0) {
        return { total: 0, aprobados: 0, reprobados: 0, porcentajeAprobados: 0, promedio: 0, mejor: 0, peor: 0 };
    }

    const aprobados = resultados.filter(r => r.aprobado).length;
    const porcentajes = resultados.map(r => r.porcentaje);
    const suma = porcentajes.reduce((acumulado, porcentaje) => acumulado + porcentaje, 0);

    return {
        total: total,
        aprobados: aprobados,
        reprobados: total - aprobados,
        porcentajeAprobados: redondear((aprobados / total) * 100),
        promedio: redondear(suma / total),
        mejor: Math.max(...porcentajes),
        peor: Math.min(...porcentajes)
    };
}

// Las mismas estadísticas, pero una fila por cada examen
function estadisticasPorExamen(resultados) {
    const grupos = {};

    resultados.forEach(resultado => {
        if (!grupos[resultado.examenId]) {
            grupos[resultado.examenId] = { titulo: resultado.examenTitulo, resultados: [] };
        }

        grupos[resultado.examenId].resultados.push(resultado);
    });

    return Object.keys(grupos).map(examenId => ({
        examenId: examenId,
        titulo: grupos[examenId].titulo,
        ...calcularEstadisticas(grupos[examenId].resultados)
    }));
}

export { calcularEstadisticas, estadisticasPorExamen };
