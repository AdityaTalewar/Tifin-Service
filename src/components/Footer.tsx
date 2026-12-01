import { useTheme } from '../contexts/ThemeContext';

interface FooterProps {
  onOpenSettings: () => void;
  onOpenApiDocs: () => void;
}

export function Footer({ onOpenSettings, onOpenApiDocs }: FooterProps) {
  const { theme } = useTheme();

  return (
    <footer className="bg-[#FAF9F6] py-12 text-sm text-[#54504A] dark:bg-[#0F1110] dark:text-[#B5B9B4]">
      <div className="mx-auto flex max-w-[1200px] flex-col justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div>
          <p className="font-display text-lg font-semibold text-[#181715] dark:text-[#F4F3EE]">
            Gharana Tiffin
          </p>
          <p className="mt-1 text-xs">
            Daily zero-waste steel dabba service · WCAG 2.1 AA Accessible
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs">
          <a href="#menu" className="hover:text-[#181715] hover:underline dark:hover:text-[#F4F3EE]">
            Menu
          </a>
          <a href="#plans" className="hover:text-[#181715] hover:underline dark:hover:text-[#F4F3EE]">
            Weekly Plans
          </a>
          <button
            type="button"
            onClick={onOpenSettings}
            className="cursor-pointer hover:text-[#181715] hover:underline dark:hover:text-[#F4F3EE]"
          >
            Active Theme: {theme === 'dark' ? 'Dark' : 'Light'}
          </button>
          <button
            type="button"
            onClick={onOpenApiDocs}
            className="cursor-pointer hover:text-[#181715] hover:underline dark:hover:text-[#F4F3EE]"
          >
            API Reference
          </button>
        </div>
      </div>
    </footer>
  );
}
