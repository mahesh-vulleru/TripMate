import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BackToTopButton } from './BackToTopButton';

describe('BackToTopButton', () => {
  beforeEach(() => {
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 });
    window.matchMedia = vi.fn().mockReturnValue({ matches: false });
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  });

  it('appears after the visitor scrolls down and scrolls smoothly to the top', () => {
    render(<BackToTopButton />);
    expect(screen.queryByRole('button', { name: 'Back to top' })).not.toBeInTheDocument();

    Object.defineProperty(window, 'scrollY', { configurable: true, value: 600 });
    fireEvent.scroll(window);

    fireEvent.click(screen.getByRole('button', { name: 'Back to top' }));
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
  });

  it('uses non-animated scrolling when reduced motion is preferred', () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: true });
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 600 });
    render(<BackToTopButton />);

    fireEvent.click(screen.getByRole('button', { name: 'Back to top' }));
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'auto' });
  });
});
