/**
 * ErrorBoundary.js — Límite de errores (Error Boundary)
 *
 * Propósito:
 *   Capturar errores no controlados en el árbol de componentes de React
 *   y mostrar una pantalla de recuperación simple en lugar de un crash
 *   silencioso. Esto cumple con el requisito de "Manejo de Errores".
 *
 * Funcionamiento:
 *   - componentDidCatch captura el error y lo registra.
 *   - getDerivedStateFromError actualiza el estado para mostrar la UI alternativa.
 *   - El botón "Reintentar" reinicia el estado y permite recuperar la app.
 *
 * Uso:
 *   <ErrorBoundary>
 *     <App />
 *   </ErrorBoundary>
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS, FONTS, SIZES } from '../constants/theme';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.warn('[ErrorBoundary] Error capturado:', error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.container}>
          <Text style={styles.title}>¡Ups!</Text>
          <Text style={styles.message}>
            Algo salió mal. Toca "Reintentar" para volver a empezar.
          </Text>
          <TouchableOpacity style={styles.button} onPress={this.handleRetry} activeOpacity={0.7}>
            <Text style={styles.buttonText}>Reintentar</Text>
          </TouchableOpacity>
        </View>
      );
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SIZES.screenPadding,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: FONTS.title,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  message: {
    color: COLORS.textSecondary,
    fontSize: FONTS.body,
    textAlign: 'center',
    marginBottom: 24,
  },
  button: {
    backgroundColor: COLORS.accent,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: SIZES.buttonRadius,
  },
  buttonText: {
    color: COLORS.textPrimary,
    fontSize: FONTS.body,
    fontWeight: 'bold',
  },
});
