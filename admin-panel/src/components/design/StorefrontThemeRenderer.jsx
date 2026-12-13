import ClassicMenuTheme from './ClassicMenuTheme';
import ArtisanMenuTheme from './ArtisanMenuTheme';
import RoasteryMenuTheme from './RoasteryMenuTheme';
import NoirMenuTheme from './NoirMenuTheme';
import SundaeMenuTheme from './SundaeMenuTheme';
import SpeakeasyMenuTheme from './SpeakeasyMenuTheme';

/**
 * Modular theme dispatcher so additional themes (e.g. Modern, Minimal)
 * can be plugged in without refactoring the Design Studio shell.
 */
export default function StorefrontThemeRenderer({
  activeTheme = 'classic',
  classicConfig,
  restaurant,
  viewport = 'mobile',
}) {
  switch (activeTheme) {
    case 'speakeasy':
      return (
        <SpeakeasyMenuTheme
          config={classicConfig}
          restaurant={restaurant}
          viewport={viewport}
        />
      );
    case 'sundae':
      return (
        <SundaeMenuTheme
          config={classicConfig}
          restaurant={restaurant}
          viewport={viewport}
        />
      );
    case 'noir':
      return (
        <NoirMenuTheme
          config={classicConfig}
          restaurant={restaurant}
          viewport={viewport}
        />
      );
    case 'roastery':
      return (
        <RoasteryMenuTheme
          config={classicConfig}
          restaurant={restaurant}
          viewport={viewport}
        />
      );
    case 'artisan':
      return (
        <ArtisanMenuTheme
          config={classicConfig}
          restaurant={restaurant}
          viewport={viewport}
        />
      );
    case 'classic':
    default:
      return (
        <ClassicMenuTheme
          config={classicConfig}
          restaurant={restaurant}
          viewport={viewport}
        />
      );
  }
}
