import { render, screen } from '@testing-library/react';
import App from './App';

// Prueba básica para garantizar que el formulario de ingreso aparece.
test('muestra el formulario de ingreso', () => {
  render(<App />);
  const heading = screen.getByRole('heading', { name: /ingreso al gimnasio/i });
  expect(heading).toBeInTheDocument();
});
