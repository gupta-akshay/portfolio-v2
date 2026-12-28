import { Toaster } from 'react-hot-toast';
import ContactFormInteractive from '@/app/components/ContactFormInteractive/ContactFormInteractive';
import MapSection from '@/app/components/MapSection/MapSection';
import PageHeader from '@/app/components/PageHeader/PageHeader';
import SocialBar from '@/app/components/SocialBar/SocialBar';
import { contactContent } from '@/lib/site-content';

import styles from '@/app/styles/sections/contactSection.module.scss';

export default function Contact() {
  return (
    <>
      <Toaster toastOptions={{ className: styles.toast ?? '' }} />
      <section id='contact' className='section'>
        <div className='container'>
          <PageHeader title={contactContent.heading}>
            <p>{contactContent.intro}</p>
          </PageHeader>

          <div className={styles.grid}>
            <ContactFormInteractive />

            <dl className={styles.aside}>
              <div>
                <dt>Email</dt>
                {contactContent.emails.map((email) => (
                  <dd key={email}>
                    <a href={`mailto:${email}`}>{email}</a>
                  </dd>
                ))}
              </div>
              <div>
                <dt>Based in</dt>
                <dd>{contactContent.location}</dd>
              </div>
              <div>
                <dt>Elsewhere</dt>
                <dd>
                  <SocialBar />
                </dd>
              </div>
            </dl>
          </div>

          <MapSection />
        </div>
      </section>
    </>
  );
}
