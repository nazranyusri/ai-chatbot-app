import { renderWithProviders } from '../test-utils';
import HomeScreen from '../../src/app';

describe('Home route', () => {
  it('renders the welcome screen', async () => {
    const { getByText } = await renderWithProviders(<HomeScreen />);

    expect(getByText('Welcome to ChatBot App')).toBeTruthy();
  });
});
