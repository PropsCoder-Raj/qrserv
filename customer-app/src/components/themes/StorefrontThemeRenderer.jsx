import ClassicMenuTheme from './ClassicMenuTheme';
import ArtisanMenuTheme from './ArtisanMenuTheme';
import RoasteryMenuTheme from './RoasteryMenuTheme';
import NoirMenuTheme from './NoirMenuTheme';
import SundaeMenuTheme from './SundaeMenuTheme';
import SpeakeasyMenuTheme from './SpeakeasyMenuTheme';

/**
 * Modular storefront theme dispatcher. Future themes (Modern, Minimal)
 * can be registered in this switch without modifying Menu.jsx.
 */
export default function StorefrontThemeRenderer({
  activeTheme = 'classic',
  classicConfig,
  ...props
}) {
  switch (activeTheme) {
    case 'speakeasy':
      return <SpeakeasyMenuTheme designConfig={classicConfig} {...props} />;
    case 'sundae':
      return <SundaeMenuTheme designConfig={classicConfig} {...props} />;
    case 'noir':
      return <NoirMenuTheme designConfig={classicConfig} {...props} />;
    case 'roastery':
      return <RoasteryMenuTheme designConfig={classicConfig} {...props} />;
    case 'artisan':
      return <ArtisanMenuTheme designConfig={classicConfig} {...props} />;
    case 'classic':
    default:
      return <ClassicMenuTheme designConfig={classicConfig} {...props} />;
  }
}
