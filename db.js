'use strict';

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
    throw new Error('Faltan SUPABASE_URL o SUPABASE_KEY en las variables de entorno.');
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function probarConexion() {
    const { error } = await supabase
        .from('usuarios')
        .select('id')
        .limit(1);

    if (error) {
        throw error;
    }
}

// Crea el usuario en auth.users; el trigger de Supabase llena public.usuarios automáticamente
async function crearUsuario(nombre, correo, password) {
    const { data, error } = await supabase.auth.admin.createUser({
        email: correo,
        password: password,
        email_confirm: true,
        user_metadata: {
            nombre: nombre
        }
    });

    if (error) {
        throw error;
    }

    return data.user.id;
}

async function obtenerUsuarioPorCorreo(correo) {
    const { data, error } = await supabase
        .from('usuarios')
        .select('id, nombre, correo, creado_en')
        .eq('correo', correo)
        .maybeSingle();

    if (error) {
        throw error;
    }

    return data || undefined;
}

async function cerrar() {
    return;
}

module.exports = { probarConexion, crearUsuario, obtenerUsuarioPorCorreo, cerrar };