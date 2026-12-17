import { mount } from '../../lib/mount';
import NewsletterReceipt from './Receipt';

// Keep provider parameters out of the language switcher and shared links.
if (new URLSearchParams(location.search).get('via') === 'buttondown') {
  history.replaceState(null, '', location.pathname);
}
mount(<NewsletterReceipt />);
