import Link from "next/link";

import JsonLd from "@/components/seo/JsonLd";
import ArticleShell, { type OutlineItem } from "@/components/site/ArticleShell";
import ComparisonTable from "@/components/site/ComparisonTable";
import PageHead from "@/components/site/PageHead";
import PageShell from "@/components/site/PageShell";
import { publicPageMetadata } from "@/lib/seo";
import { breadcrumbSchema } from "@/lib/structured-data";
import { SUPPORT_EMAIL } from "@/lib/site";

export const metadata = publicPageMetadata({
  title: "Privacy Policy",
  description:
    "How Scope and Lectra Notes, operated by Noel Jubil Sason, access, use, store, share, retain, and protect account data, user content, and optional AI requests.",
  path: "/privacy",
});

const LAST_UPDATED = "December 9, 2026";

// The legal text below is carried over from the previous page byte for byte.
// Only the page structure around it is new.
const highlights = [
  {
    title: "Local-first stays the default",
    copy: "Scope stores its core LMS search index in browser-local storage. The website reflects synced data only after you explicitly sign in or sync a document through connected product flows.",
  },
  {
    title: "Connected data is product data, not ad-tech data",
    copy: "When you sign in, the web app reads shared records such as document handoff metadata and student profile facts. These records support the product itself rather than a tracking or advertising business model.",
  },
  {
    title: "AI is local-first, with explicit fallback",
    copy: "The extension tries Chrome's on-device model first. If cloud fallback is used, the retrieved course context is sent through Scope's own servers only to generate the requested answer.",
  },
  {
    title: "Shared identity, scoped access",
    copy: "The website uses the same shared account system as Scope and Lectra Notes. Access to synced records stays scoped to the signed-in user, protected by secure access controls, and hardened by cross-account protection events.",
  },
  {
    title: "Calendar access is optional",
    copy: "If you use syllabus or planner calendar sync, Scope may request Google Calendar event access so selected course dates can be written to your calendar. Core search does not require it.",
  },
  {
    title: "Questions and support",
    copy: SUPPORT_EMAIL,
  },
];

const outline: OutlineItem[] = [
  {
    id: "who-we-are",
    label: "Who we are",
  },
  {
    id: "what-google-user-data-we-collect",
    label: "What Google user data we collect",
  },
  {
    id: "how-we-use-google-user-data",
    label: "How we use Google user data",
  },
  {
    id: "scope-browser-extension-permissions",
    label: "Scope browser extension permissions",
  },
  {
    id: "how-we-share-transfer-or-disclose-data",
    label: "How we share, transfer, or disclose data",
  },
  {
    id: "how-we-protect-your-data",
    label: "How we protect your data",
  },
  {
    id: "lectra-notes-and-the-apple-app-store",
    label: "Lectra Notes and the Apple App Store",
  },
  {
    id: "data-lectra-collects-on-apple-devices",
    label: "Data Lectra collects on Apple devices",
  },
  {
    id: "how-lectra-uses-your-data",
    label: "How Lectra uses your data",
  },
  {
    id: "on-device-study-intelligence-on-apple-devices",
    label: "On-device study intelligence on Apple devices",
  },
  {
    id: "lecture-recording-and-the-microphone",
    label: "Lecture recording and the microphone",
  },
  {
    id: "camera-and-photos",
    label: "Camera and Photos",
  },
  {
    id: "polya-and-anthropic-claude",
    label: "Polya and Anthropic Claude",
  },
  {
    id: "remote-desktop",
    label: "Remote Desktop",
  },
  {
    id: "lectra-projects-github-terminal-and-ssh",
    label: "Lectra Projects, GitHub, terminal, and SSH",
  },
  {
    id: "sign-in-with-apple-icloud-and-notifications",
    label: "Sign in with Apple, iCloud, and notifications",
  },
  {
    id: "tracking-and-app-tracking-transparency",
    label: "Tracking and App Tracking Transparency",
  },
  {
    id: "deleting-your-account-from-within-lectra",
    label: "Deleting your account from within Lectra",
  },
  {
    id: "data-retention-and-deletion",
    label: "Data retention and deletion",
  },
  {
    id: "changes-to-this-policy",
    label: "Changes to this policy",
  },
  {
    id: "contact-us",
    label: "Contact us",
  },
];

export default function PrivacyPage() {
  return (
    <PageShell>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Privacy", path: "/privacy" },
          ]),
        ]}
      />
      <article aria-labelledby="privacy-title">
        <PageHead
          wide
          context="Privacy policy"
          title={<span id="privacy-title">How Scope handles your data.</span>}
          lede={
            <>
              <p>
                This Privacy Policy explains how the Scope application and website
                (collectively, &ldquo;Scope,&rdquo; the &ldquo;Service&rdquo;),
                operated by Noel Jubil Sason, accesses, uses, stores, shares, retains,
                and protects your data, including data obtained from your Google
                Account. Scope is local-first where that matters most: course
                indexing, fast search, and day-to-day retrieval. Connected web and
                document workflows exist to support you, not to turn academic
                behavior into an analytics funnel.
              </p>
              <p className="text-[14.5px] text-stone">Last updated: {LAST_UPDATED}</p>
            </>
          }
        />

        <div className="mx-auto max-w-[1200px] px-5 pb-16 sm:px-8 sm:pb-20">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {highlights.map((section) => (
              <div key={section.title} className="rounded-[18px] bg-wash p-6">
                <h2 className="text-[16.5px] font-semibold leading-snug tracking-[-0.015em] text-ink">
                  {section.title}
                </h2>
                <p className="mt-2 text-[15.5px] leading-[1.6] text-stone">
                  {section.copy === SUPPORT_EMAIL ? (
                    <a href={`mailto:${SUPPORT_EMAIL}`} className="link wrap-anywhere">
                      {SUPPORT_EMAIL}
                    </a>
                  ) : (
                    section.copy
                  )}
                </p>
              </div>
            ))}
          </div>
        </div>

        <ArticleShell outline={outline}>
          <h2 id="who-we-are">Who we are</h2>
          <p>
            Scope is developed and operated by Noel Jubil Sason, an individual
            developer; Scope is not a company. Scope was previously named
            Canvascope. The rename did not change who operates it, this policy, or how your data is handled. This policy applies
            to the Scope browser extension, the Scope website and web app,
            the Lectra Notes app distributed on the Apple App Store, and
            the Lectra-connected workflows that share the same account
            system. If you have any questions about this policy or your
            data, contact us at{" "}
            <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
          </p>

          <h2 id="what-google-user-data-we-collect">
            What Google user data we collect
          </h2>
          <p>
            When you choose to sign in with Google for account-linked
            product features, we request the limited OpenID Connect scopes{" "}
            <code>openid</code>, <code>email</code>, and{" "}
            <code>profile</code>. Through these scopes we access and
            collect the following Google user data:
          </p>
          <ul>
            <li>
              Your Google Account unique identifier (the &ldquo;sub&rdquo;
              claim)
            </li>
            <li>Your email address</li>
            <li>Your basic profile information, such as your name</li>
            <li>Your Google profile picture (if available)</li>
          </ul>
          <p>
            If you choose to use Scope&apos;s syllabus or planner calendar
            sync features, we may also request{" "}
            <code className="wrap-anywhere">https://www.googleapis.com/auth/calendar.events</code>{" "}
            so Scope can create selected course schedule events in Google
            Calendar. For that feature, we may store Google OAuth tokens
            needed to keep calendar writes working until you disconnect
            access or the tokens expire.
          </p>
          <p>
            We do <strong>not</strong> request or access your Gmail
            messages, Google Classroom data, contacts, or broad calendar
            read/write scopes beyond the event-level access described
            above. We only receive data you explicitly authorize during
            the Google consent flow.
          </p>

          <h2 id="how-we-use-google-user-data">
            How we use Google user data
          </h2>
          <p>
            We use the Google user data described above solely to provide
            and improve user-facing features of Scope. Specifically, we
            use it to:
          </p>
          <ul>
            <li>
              Authenticate you and create or restore your Scope account
              session
            </li>
            <li>
              Identify you across the shared Scope and Lectra account
              system so your synced documents and other account records
              are scoped to you
            </li>
            <li>
              Personalize Scope AI responses when you save or allow Scope
              to auto-capture student profile facts such as current
              courses, study preferences, or pending todo count
            </li>
            <li>
              Display your name, email, and profile picture in the
              signed-in interface
            </li>
            <li>
              Create selected Google Calendar events when you explicitly
              run a calendar sync workflow
            </li>
            <li>
              Contact you about your account or provide support when
              needed
            </li>
          </ul>
          <p>
            We do <strong>not</strong> use Google user data for
            advertising, targeted or personalized ads, retargeting,
            profiling, selling to data brokers or information resellers,
            determining credit-worthiness, lending, building independent
            databases, or training, developing, or improving generalized
            artificial intelligence or machine learning models.
            Scope&rsquo;s use of information received from Google APIs
            adheres to the{" "}
            <a
              href="https://developers.google.com/terms/api-services-user-data-policy"
              target="_blank"
              rel="noopener noreferrer"
            >
              Google API Services User Data Policy
            </a>
            , including the Limited Use requirements.
          </p>

          <h2 id="scope-browser-extension-permissions">
            Scope browser extension permissions
          </h2>
          <p>
            <strong>Permissions at a glance.</strong> What the Scope
            browser extension asks for and what each item is used for, in
            one place. The paragraphs of this policy are the controlling
            description. For what to check before installing any Canvas
            extension, see{" "}
            <Link href="/guides/canvas-extension-safety">
              Are Canvas extensions safe?
            </Link>
            .
          </p>
          <ComparisonTable
            caption="Scope browser extension permissions at a glance"
            columns={["Used for", "Optional?"]}
            rows={[
              {
                label: "Canvas and Brightspace course pages",
                cells: [
                  "Reading the course pages you open to build the LMS search index, which is stored in browser-local storage. The extension’s page features are declared for Canvas, Brightspace, Gradescope, Kaltura lecture-video pages, and Berkeley’s course scheduler, and are not loaded on login, logout, or single-sign-on pages.",
                  "Needed for search.",
                ],
              },
              {
                label: "All websites and local files",
                cells: [
                  /* verify: why the all-sites host permission is declared */
                  "The extension declares access to all websites and to local files, so Chrome’s install prompt shows that access.",
                  "Granted at install. Site access can be narrowed afterwards in Chrome’s extension settings.",
                ],
              },
              {
                label: "Open tabs and navigation",
                cells: [
                  "Lets the extension see the address and title of open tabs and when pages finish loading; Chrome describes this as reading browsing history. The Chrome Web Store listing discloses web history and user activity among the data handled.",
                  "Granted at install.",
                ],
              },
              {
                label: "Browser-local storage",
                cells: [
                  "Holding the core LMS search index and your extension settings.",
                  "Needed.",
                ],
              },
              {
                label: "Google sign-in (openid, email, profile)",
                cells: [
                  "Authenticating you and keeping synced documents and student profile facts scoped to your account.",
                  "Optional; requested only for account-linked product features.",
                ],
              },
              {
                label: "Google Calendar (calendar.events)",
                cells: [
                  "Creating selected course schedule events in Google Calendar when you run the syllabus or planner calendar sync. OAuth tokens are kept until you disconnect access or they expire.",
                  "Optional; requested only for that feature. Core search does not require it.",
                ],
              },
              {
                label: "AI answers",
                cells: [
                  "Chrome’s on-device model first. If cloud fallback is used, or a full-course context question needs a larger cloud route, the retrieved course context is sent through Scope’s own servers to Google (Gemini) or Anthropic (Claude) solely to generate the requested answer.",
                  "Cloud fallback is optional.",
                ],
              },
              {
                label: "Never used for",
                cells: [
                  "Selling your data, advertising, data brokers, or training generalized AI or machine learning models. Scope does not take quizzes, write submissions, or interact with Canvas quiz logs.",
                  "—",
                ],
              },
            ]}
          />
          <p>
            The Scope browser extension does not read, store, or sync your
            clipboard.
          </p>

          <h2 id="how-we-share-transfer-or-disclose-data">
            How we share, transfer, or disclose data
          </h2>
          <p>
            We do <strong>not</strong> sell your Google user data or any
            other personal data, and we do not transfer or disclose it to
            third parties for purposes other than providing or improving
            the Service. We share data only in the following limited
            circumstances:
          </p>
          <ul>
            <li>
              <strong>Service providers / subprocessors:</strong> We use
              infrastructure providers, including Supabase (database and
              authentication) and our hosting provider, to store and
              process data strictly on our behalf and under contractual
              confidentiality and security obligations. These providers
              may not use your data for their own purposes.
            </li>
            <li>
              <strong>AI fallback providers:</strong> Scope tries
              Chrome&apos;s on-device model first. If you use cloud AI
              fallback, or if a full-course context question needs a
              larger cloud route, the retrieved course context may be sent
              through Scope&apos;s own servers to Google (Gemini) or
              Anthropic (Claude) solely to generate the requested answer.
              This does not change the local-first search index, and we do
              not use this data to train generalized AI models.
            </li>
            <li>
              <strong>Legal requirements:</strong> We may disclose data if
              required to do so by law, regulation, legal process, or
              enforceable governmental request.
            </li>
            <li>
              <strong>With your direction:</strong> We share data when you
              explicitly direct us to, such as syncing a document between
              connected Scope and Lectra workflows.
            </li>
          </ul>

          <h2 id="how-we-protect-your-data">How we protect your data</h2>
          <p>
            Security procedures are in place to protect the
            confidentiality of your data. We use encryption in transit
            (HTTPS/TLS) for all data exchanged with Google and our
            servers, and your session is carried in a signed, secure,
            HTTP-only cookie. Access to synced records is scoped to the
            authenticated user and protected by secure access controls.
            When Google Cross-Account Protection sends a valid
            account-risk event, Scope can revoke affected sessions and,
            for disabled accounts, block future token issuance until the
            account is re-enabled. We restrict internal access to personal
            data to what is necessary to operate and support the Service.
          </p>

          <h2 id="lectra-notes-and-the-apple-app-store">
            Lectra Notes and the Apple App Store
          </h2>
          <p>
            Lectra Notes is the Apple App Store app from Scope for iPhone
            and iPad. You sign in to Lectra with the same Scope account,
            using <strong>Sign in with Apple</strong> or Google, and
            Lectra lets you receive course PDFs, read them, annotate them
            by hand with Apple Pencil, and use a local Projects workspace
            with an editor, terminal, Git, Python, optional GitHub
            linking, and optional SSH connections that you start yourself.
            The sections below describe Lectra&rsquo;s data practices
            specifically and map them to the data types Apple uses in App
            Store privacy (&ldquo;Nutrition&rdquo;) labels. Lectra
            contains no third-party advertising, analytics, or tracking
            SDKs. It does count active users first-party, as described
            below.
          </p>

          <h2 id="data-lectra-collects-on-apple-devices">
            Data Lectra collects on Apple devices
          </h2>
          <p>
            Consistent with Apple&rsquo;s App Store privacy categories,
            Lectra collects the following data, and only to operate the
            app&rsquo;s features (&ldquo;App Functionality&rdquo;). Each
            type is
            <strong> linked to your identity</strong> because it is stored
            under your authenticated account:
          </p>
          <ul>
            <li>
              <strong>Contact Info - Name and Email Address:</strong> When
              you sign in, we receive your name and email address from
              Sign in with Apple or Google so we can create and restore
              your account. If you use Apple&rsquo;s{" "}
              <strong>Hide My Email</strong>, we only receive the private
              relay address Apple provides.
            </li>
            <li>
              <strong>
                User Content - Files and handwritten annotations:
              </strong>{" "}
              Your documents and everything you write on them are saved
              on your device. When you&rsquo;re signed in and turn on{" "}
              <strong>Back up pages</strong>, a copy of each
              document&rsquo;s pages, a PDF with your marks drawn in, is
              kept with your account. On accounts with library sync, your
              documents, folders, and everything written on their pages,
              Python notebooks included, are kept with your account so
              every device you sign in on shows the same library. Code
              projects stay on your device unless you push them to GitHub,
              and lecture recordings always stay on your device.
            </li>
            <li>
              <strong>Identifiers - User ID and Device ID:</strong> We
              store your account user ID, GitHub account linkage metadata
              if you connect GitHub, and a per-install device identifier
              (a random ID generated on your device) so documents and
              projects can be delivered to the right Apple device and
              scoped to the right account.
            </li>
          </ul>
          <p>Lectra also counts active use:</p>
          <ul>
            <li>
              <strong>
                Usage &amp; Diagnostics - Product Interaction:
              </strong>{" "}
              So we can tell how many people actually use Lectra, the app
              sends a short &ldquo;someone is using this&rdquo; count while
              you use it. The count carries the random per-install
              identifier above, the platform, and the app version -
              nothing else. It works whether or not you have an account.
              When you&rsquo;re signed in, the count is linked to your
              account. It never includes document names, document
              contents, annotations, or anything you wrote, and it is
              never combined with data from other companies or used for
              advertising. To stop it, turn off{" "}
              <strong>Share Usage Counts</strong> in Lectra&rsquo;s{" "}
              <strong>Settings &gt; Privacy</strong>; everything else works
              the same.
            </li>
          </ul>
          <p>
            To deliver documents in near real time, Lectra also registers
            an Apple Push Notification service (APNs) device token, your
            device&rsquo;s name (for example, &ldquo;Jordan&rsquo;s
            iPad&rdquo;), and the device identifier above with our
            servers. These are used solely to wake the app and fetch your
            pending documents.
          </p>
          <p>
            Lectra does <strong>not</strong> request or collect your
            precise or coarse location, contacts, health or fitness data,
            financial information, Safari/browser browsing history, or
            advertising data. Lectra does not include in-app purchases or
            collect purchase history. Lectra uses the microphone, the
            camera, and your photo library only for features you start, as
            described in{" "}
            <a href="#lecture-recording-and-the-microphone">
              Lecture recording and the microphone
            </a>{" "}
            and <a href="#camera-and-photos">Camera and Photos</a>.
          </p>

          <h2 id="how-lectra-uses-your-data">
            How Lectra uses your data
          </h2>
          <p>
            Under Apple&rsquo;s data-use definitions, Lectra uses the data
            above for <strong>App Functionality</strong> only:
            authenticating you, delivering and syncing your documents and
            annotations, registering your device for notifications,
            letting you edit local project files, connecting to GitHub
            when you choose to link it, and providing support. Some
            on-device study features personalize what you see (for
            example, generating a summary of the document in front of
            you), but this personalization happens on your device, as
            described below.
          </p>
          <p>
            Lectra does <strong>not</strong> use your data for Third-Party
            Advertising, for our own Advertising or Marketing, or for
            cross-app/cross-site Analytics, and we do not sell your data
            or share it with data brokers.
          </p>

          <h2 id="on-device-study-intelligence-on-apple-devices">
            On-device study intelligence on Apple devices
          </h2>
          <p>
            Lectra&rsquo;s study tools, summaries, flashcards, tags, and
            answers, run on-device using Apple&rsquo;s on-device
            Foundation Models (Apple Intelligence) when your device
            supports them. The text of your documents is processed{" "}
            <strong>privately on your device</strong> to generate these
            results. Lectra does not send your document contents to Scope
            servers or to any third party to power these features, and
            your content is <strong>not</strong> used to train, develop,
            or improve any generalized AI or machine-learning models. If a
            device or OS does not support Apple Intelligence, these
            features are simply unavailable rather than routed off device.
            They&rsquo;re off until you turn them on in Lectra&rsquo;s{" "}
            <strong>Settings &gt; Intelligence</strong>.
          </p>

          <h2 id="lecture-recording-and-the-microphone">
            Lecture recording and the microphone
          </h2>
          <p>
            Lectra can record a lecture while you take notes, so you can
            tap your handwriting later and hear what was said at that
            moment. Lectra uses the microphone only for this, and only
            after you start a recording. The first time you start one,
            your device asks whether Lectra may use the microphone. You
            can turn that off at any time in{" "}
            <strong>Settings &gt; Privacy &amp; Security &gt; Microphone</strong>.
          </p>
          <ul>
            <li>
              <strong>Recordings stay on your device.</strong> Lectra keeps
              each recording on the device you made it on. Recordings are
              not uploaded to Scope or anyone else, they don&rsquo;t sync
              to your other devices, they aren&rsquo;t included in iCloud
              or device backups, and they aren&rsquo;t included when you
              share or export a document. We never receive your
              recordings.
            </li>
            <li>
              <strong>Transcripts are optional and made on your
              device.</strong> Lectra transcribes a recording only when you
              ask it to. The first time, your device asks whether Lectra may
              use speech recognition. Transcription runs on your device with
              Apple&rsquo;s speech recognition, and your audio is not sent
              anywhere to be transcribed. If your device can&rsquo;t
              transcribe a language on the device, Lectra doesn&rsquo;t
              offer a transcript in that language. Some devices first need a
              language file from Apple; Lectra asks before downloading it,
              and no audio is sent.
            </li>
            <li>
              <strong>You can delete recordings.</strong> Delete a
              recording in Lectra at any time. Deleting Lectra from your
              device deletes its recordings too. Because recordings
              aren&rsquo;t backed up, a deleted recording can&rsquo;t be
              restored.
            </li>
          </ul>

          <h2 id="camera-and-photos">Camera and Photos</h2>
          <p>
            Lectra asks to use the camera the first time you do one of two
            things:
          </p>
          <ul>
            <li>
              <strong>Scan a document.</strong> The pages you scan become a
              PDF in your library and are treated like any other document.
              Lectra reads the text on scanned pages on your device so you
              can search it; the scan isn&rsquo;t sent anywhere to do that.
            </li>
            <li>
              <strong>Pair a Mac by its code.</strong> When you pair a Mac
              for Remote Desktop, the camera looks only for the code your
              Mac shows. Lectra doesn&rsquo;t save the camera image.
            </li>
          </ul>
          <p>
            To add photos to a scan or a new document, you pick them in
            Apple&rsquo;s photo picker. Lectra receives only the photos you
            pick, not your library. Lectra asks to add to your photo
            library only when you save exported pages to Photos. You can
            change camera and photo access at any time in{" "}
            <strong>Settings &gt; Privacy &amp; Security</strong>.
          </p>

          <h2 id="polya-and-anthropic-claude">
            Polya and Anthropic Claude
          </h2>
          <p>
            In a Polya Notebook, Polya checks your handwritten work and
            answers questions about it. Polya runs on Anthropic&rsquo;s
            Claude with your own Anthropic API key, and Anthropic bills your
            Anthropic account for those requests under its own terms. Polya
            is separate from the on-device study tools described above.
          </p>
          <p>
            Before Polya can send anything, you add your key and agree to a
            short statement of what leaves your device. After that, when you
            check a page or ask Polya something, a picture of that notebook
            page and your messages go from your device directly to
            Anthropic. They don&rsquo;t pass through Scope&rsquo;s servers,
            and Scope doesn&rsquo;t store or log them. Nothing else in your
            library is sent, and nothing is sent until you ask. Lectra saves
            your conversation with Polya alongside the notebook.
            Anthropic&rsquo;s processing is governed by its own{" "}
            <a
              href="https://www.anthropic.com/legal/privacy"
              target="_blank"
              rel="noopener noreferrer"
            >
              privacy policy
            </a>{" "}
            and the terms for your Anthropic account.
          </p>
          <p>
            Lectra checks your key with Anthropic, then keeps it in the
            Apple Keychain on your device for your Lectra account. The key
            is never synced, and Lectra shows only its last four characters.
          </p>

          <h2 id="remote-desktop">Remote Desktop</h2>
          <p>
            Remote Desktop lets Lectra on your iPad show and control a Mac
            that runs the free Lectra for Mac app, signed in to the same
            account. To let your iPad find and wake the Mac, the Mac app
            keeps its details up to date in your account while sharing is
            on: the Mac&rsquo;s name, a device identifier, its network
            hardware address and local network addresses, and a
            notification token.
          </p>
          <p>
            When you connect, our servers help the two devices find each
            other. The session itself, including the Mac&rsquo;s screen,
            your taps and typing, text you share between the
            clipboards, and files you send, is encrypted between your iPad
            and your Mac. When the devices can&rsquo;t reach each other
            directly, the encrypted session can pass through a relay server
            that forwards it without being able to read it. Scope
            doesn&rsquo;t record or store your sessions.
          </p>

          <h2 id="lectra-projects-github-terminal-and-ssh">
            Lectra Projects, GitHub, terminal, and SSH
          </h2>
          <p>
            Lectra Projects is an optional local developer workspace
            inside the app. Project files, terminal history, and Git
            metadata stay inside Lectra&rsquo;s app sandbox unless you
            export them or push them somewhere else. The one exception is
            your terminal startup file (<code>~/.zshrc</code>), which
            follows your iCloud account so it&rsquo;s the same on your
            devices.
          </p>
          <p>
            If you connect GitHub, Lectra uses GitHub OAuth through the
            shared Scope account system or a personal access token you
            enter. The resulting GitHub token is stored in the iOS
            Keychain and attached only to requests made to GitHub so you
            can browse repositories, clone, pull, commit, and push. You
            can disconnect GitHub from Lectra, and GitHub access is also
            subject to GitHub&rsquo;s own terms and privacy policy.
          </p>
          <p>
            If you use SSH in the terminal, you enter the host, username,
            and credentials yourself. SSH passwords are used for the
            connection attempt and are not stored by Lectra. Known-host
            records are stored locally to warn if a host key changes. When
            you connect to a local network host, iPadOS may ask for local
            network permission; Lectra uses that access only for the
            user-entered development host or local service.
          </p>

          <h2 id="sign-in-with-apple-icloud-and-notifications">
            Sign in with Apple, iCloud, and notifications
          </h2>
          <p>
            <strong>Sign in with Apple.</strong> Lectra offers Sign in
            with Apple and requests only your name and email. You may
            choose to hide your email with Apple&rsquo;s private relay; we
            never receive more than what you authorize during the Apple
            sign-in flow.
          </p>
          <p>
            <strong>iCloud.</strong> Lectra doesn&rsquo;t keep your documents
            in iCloud. It uses your iCloud account only to keep a few
            settings the same on your devices, such as editor preferences
            and your terminal startup file. If you use iCloud Backup for
            your device, Apple&rsquo;s backup can include Lectra&rsquo;s
            documents; lecture recordings are left out. We don&rsquo;t
            collect or read your iCloud data or backups.
          </p>
          <p>
            <strong>Push notifications.</strong> Lectra uses Apple Push
            Notification service to know when new documents are waiting.
            You can turn notifications off at any time in iOS Settings;
            document delivery then falls back to checking when you open
            the app.
          </p>

          <h2 id="tracking-and-app-tracking-transparency">
            Tracking and App Tracking Transparency
          </h2>
          <p>
            Lectra does <strong>not</strong> track you as Apple defines
            tracking. We do not link your data with third-party data for
            targeted advertising or advertising measurement, we do not
            share your data with data brokers, and Lectra contains no
            advertising identifier (IDFA) usage and no third-party
            advertising or analytics SDKs. Because Lectra does not track
            you, it does not present the App Tracking Transparency prompt.
          </p>
          <p>
            The canvascope.org website uses Vercel Web Analytics and
            Vercel Speed Insights: first-party page-view and performance
            measurement served from this site, with no cookies, no
            personal data, and no tracking across other sites.
          </p>

          <h2 id="deleting-your-account-from-within-lectra">
            Deleting your account from within Lectra
          </h2>
          <p>
            In line with Apple&rsquo;s account-deletion requirement,
            Lectra lets you permanently delete your account directly in
            the app, in <strong>Settings &gt; Account</strong>. Account
            deletion removes your account and the data stored with it on
            our servers, including backed-up pages and synced documents.
            You choose whether the documents on your device are removed
            too or kept on the device as your own. Lectra then signs you
            out. You can also sign out to clear the active session, or
            email us to request deletion, as described next.
          </p>

          <h2 id="data-retention-and-deletion">
            Data retention and deletion
          </h2>
          <p>
            We retain your account and Google user data only for as long
            as needed to provide the Service and fulfill the purposes
            described in this policy, unless a longer retention period is
            required or permitted by law. When the retention period
            expires, or when data is no longer needed, we delete or
            anonymize it.
          </p>
          <p>
            You may sign out at any time to clear your active session. You
            may also request access to, correction of, or deletion of your
            personal data, including the Google user data, Google Calendar
            tokens, and synced product data associated with your account,
            by emailing us at{" "}
            <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. Upon
            a verified request, we will delete your account data within a
            reasonable period, except where retention is required by law.
            You can also revoke Scope&rsquo;s access to your Google
            Account at any time from your{" "}
            <a
              href="https://myaccount.google.com/permissions"
              target="_blank"
              rel="noopener noreferrer"
            >
              Google Account permissions page
            </a>
            .
          </p>

          <h2 id="changes-to-this-policy">Changes to this policy</h2>
          <p>
            We may update this Privacy Policy from time to time. If we
            change how we use Google user data, we will update this page
            and revise the &ldquo;Last updated&rdquo; date above, and
            where appropriate we will notify you within the product. Your
            continued use of the Service after changes take effect
            constitutes acceptance of the updated policy.
          </p>

          <h2 id="contact-us">Contact us</h2>
          <p>
            For any questions, concerns, or requests regarding this
            Privacy Policy or your data, contact Noel Jubil Sason at{" "}
            <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
          </p>
        </ArticleShell>
      </article>
    </PageShell>
  );
}
