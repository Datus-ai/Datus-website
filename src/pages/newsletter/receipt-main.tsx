import { mount } from '../../lib/mount';
import { followEmailReturn } from '../../modules/newsletter/receipt';
import NewsletterReceipt from './Receipt';

if (!followEmailReturn()) mount(<NewsletterReceipt />);
