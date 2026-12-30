// Mobile academy. Each case has three observations, a coached decision and a reference.
// Keep the public lesson IDs independent of the quest registry.
const mobileTracks={
 android:['Android','Separate personal apps from work, fix app settings and keep a shared device ready for the next shift.','#73e1b5'],
 ios:['iOS','Support an iPhone, follow work data between apps and plan a safe update.','#89c7ff'],
 mdm:['Device management','Learn how mobile device management (MDM) works, from enrolling one phone to running a fleet.','#c3a3ff']
}
const mobileGoogle='https://support.google.com/',mobileApple='https://support.apple.com/guide/',mobileDroid='https://developers.google.com/android/management/',mobileMS='https://learn.microsoft.com/en-us/intune/'
const mobileRefs={
 pause:mobileGoogle+'work/android/answer/7029561',camera:mobileGoogle+'android/answer/9431959',
 alerts:mobileGoogle+'android/answer/9079661',cache:mobileGoogle+'android/answer/15728899',
 work:mobileGoogle+'work/android/answer/9563584',wifi:mobileGoogle+'pixelphone/answer/6183600',
 version:mobileGoogle+'android/answer/7680439',update:mobileDroid+'control-app-updates',
 provision:mobileDroid+'provision-device',kiosk:mobileDroid+'policies/dedicated-devices',
 policy:mobileDroid+'reference/rest/v1/enterprises.devices',
 data:'https://support.apple.com/en-us/109323',focus:mobileApple+'iphone/allow-or-silence-notifications-for-a-focus-iph21d43af5b/ios',
 mic:'https://support.apple.com/en-us/101600',storage:'https://support.apple.com/en-us/108429',
 config:'https://support.apple.com/en-lamr/guide/iphone/iph6c493b19/ios',
 apple:mobileApple+'deployment/enrollment-methods-for-apple-devices-dep08f54fcf6/1/web/1.0',
 managed:mobileApple+'deployment/distribute-managed-apps-dep575bfed86/web',
 sharing:'https://support.apple.com/en-mt/guide/deployment/depaa73a4973/web',
 vpn:mobileApple+'deployment/vpn-overview-depae3d361d0/1/web/1.0',
 push:mobileApple+'deployment/configure-devices-to-work-with-apns-dep2de55389a/web',
 enforce:mobileApple+'deployment/install-and-enforce-software-updates-depd30715cbb/web',
 plan:mobileMS+'fundamentals/planning-guide', compliance:mobileMS+'device-security/compliance/overview',
 retire:mobileMS+'device-management/actions/retire',setup:mobileMS+'device-enrollment/guide',
 report:mobileMS+'device-configuration/monitor-device-profile'
}
const mobileLessons=[]
function mobileLesson(id,title,ref,lead,concept,a,b,c,question,hint,right,wrong,other){
 const track=id.replace(/\d+/g,''),num=Number(id.slice(track.length)),stage=num<=4?1:num<=7?2:num<=10?3:4
 const clues=[a,b,c].map(s=>s.split('|'))
 const answers=[right,wrong,other].map((s,i)=>[...s.split('|'),!i])
 const shift=(num*7+track.length+title.length)%3
 answers.push(...answers.splice(0,shift))
 const ticket=num<5?id:mobileRelated[track][num-5]
 mobileLessons.push({id,track,num,stage,title,ref,lead,concept,clues,question,hint,answers,ticket})
}
const mobileRelated={
 android:['android1','ios1','mdm3','mdm2','mdm1','mdm3','mdm2','mdm1'],
 ios:['mdm1','mdm1','mdm2','mdm4','ios1','mdm3','mdm2','mdm2'],
 mdm:['mdm1','mdm2','mdm3','mdm3','mdm4','mdm2','mdm3','mdm2']
}
mobileLesson('android1','Wake up a work profile','pause',
'“My personal messages arrive, but every work app is gray.” Start by finding the little briefcase on the app icons.',
'A work profile gives job apps a separate space on Android. Two copies of one app can live on a phone. The briefcase marks the work copy. Pausing the profile stops work apps and their alerts together.',
'Personal apps|Running|Swipe up to see the app list. Check which copy still opens. Personal messages arriving tell us the phone is awake.',
'Work apps|Paused|Find the Work tab or the Work apps tile in Quick Settings. If every work icon is dim, check the shared switch before changing any single app.',
'After resuming|Test arrived|If the user wants to be on duty, turn work apps on. Wait for the work copy to open, then send a harmless test message. Respect scheduled breaks.',
'Only one work app is silent now. Its neighbors receive alerts. Where would you look next?',
'One shared switch affects every work app.',
'The quiet app’s notification settings|Yes. Other work apps now run, so narrow the test to that one work copy.',
'The profile switch again|If the whole profile were paused, the other work apps would also stop.',
'The personal copy’s alerts|Each copy has its own settings. Check the one with a briefcase.')
mobileLesson('android2','Let a scanner see the camera','camera',
'“The camera app works, but our scanner shows a blank preview.”',
'A permission lets one app use a phone feature. The camera app taking a picture tells you the lens works. A scanner still needs its own permission, and the work copy can have different rules.',
'Camera app|Preview OK|Use a blank sheet as the target. A live preview is enough. Nobody needs to send a photo.',
'Scanner • Work|Camera denied|Open Settings → Apps. Find the scanner with a briefcase, then Permissions → Camera. Read any organization notice before changing a setting.',
'While in use|Scan OK|With permission from the user, allow camera access while using the app. Reopen the scanner and try a sample label. A locked control goes to the administrator.',
'The scanner also asks for contacts. Which access does a simple barcode scan need?',
'Match the request to the task the user asked for.',
'Camera while scanning|The app can read a label without collecting a contact list.',
'Camera and contacts|Contact access adds personal data with no benefit to this test.',
'Contacts alone|A contact list cannot supply the camera preview.')
mobileLesson('android3','Recover just the missing alerts','alerts',
'“Order updates arrive. Dispatch alerts from the same app never do.”',
'Android apps can group notifications into categories, also called channels. An app switch covers the whole app. A category switch handles a narrower type of update. A silent alert may still appear in the notification shade.',
'App notifications|Allowed|Choose the correct app under Settings → Notifications → App notifications. A new order alert shows delivery works for at least one category.',
'Dispatch|Off|Tap the app name to inspect categories where available. Compare Dispatch with Orders. Ask which ones the person wants.',
'Sample dispatch|Delivered|Turn on Dispatch with consent and send one test. Check the shade first, then ask about sound. Honor Do Not Disturb and any quiet hours.',
'The dispatch appears immediately in the shade but makes no sound. What does that tell you?',
'Separate arrival from interruption.',
'Delivery worked. Check sound and quiet settings.|A silent category or quiet mode may explain the missing tone.',
'The app never got the dispatch.|A fresh matching alert proves it reached the phone.',
'The entire work profile is paused.|An active work app just delivered a new alert.')
mobileLesson('android4','Clear a cache without losing work','cache',
'“The app shows old thumbnails. I still have a report waiting to upload.”',
'A cache holds reusable copies, like small previews. Clearing cache can make an app rebuild them. Clear storage removes the app’s local data, which can include drafts, sign-in details and offline work.',
'Upload queue|1 pending|Confirm where the original report lives and let it sync first. Verify the destination has the report. If you cannot, protect the draft and stop.',
'Storage & cache|184 MB cache|Try a refresh first. If the old images remain, find the app in Settings → Apps → Storage & cache. Read both actions aloud.',
'Fresh thumbnail|Matches server|With approval, clear only cache and reopen the app online. The first load may take longer. Compare one image and confirm the report is still available.',
'The only available action says Clear storage and the report is still local. What now?',
'A pending upload has no verified second copy.',
'Pause and protect the report first.|A reversible delay beats losing the user’s draft.',
'Use Clear storage as a substitute.|It removes more than temporary previews.',
'Reinstall to rebuild the preview.|Removal can also discard local data.')
mobileLesson('android5','Find the right copy of an app','work',
'“IT installed the expense app. Why am I seeing a personal account?”',
'Work and personal copies can have the same name, but each holds its own sign-in and files. An organization may distribute its copy through managed Google Play, a work catalog curated by IT.',
'Home shortcut|No badge|Look for the briefcase. An old shortcut may still open a personal app even when a work copy is installed.',
'Work catalog|Installed|Open the Work tab. Launch the badged app and check only the account type, without copying the user’s address.',
'Sample expense|Work inbox|Use a fictional expense. Check the destination is the work service. Offer to replace the shortcut with the work copy.',
'The work catalog shows no expense app. Who needs this evidence?',
'Availability in a work catalog depends on assignment and eligibility.',
'The team managing the work catalog|Give them the app name, device group and time so they can check assignment.',
'The owner of the personal account|That account cannot publish work apps.',
'The team that approves personal app refunds|A personal purchase is separate from a work catalog assignment.')
mobileLesson('android6','Wi-Fi connected, page unavailable','wifi',
'“Hotel Wi-Fi shows a full signal. The schedule still will not load.”',
'Signal bars describe the radio link to a nearby access point. Reaching a service also requires a working path beyond that point. Some guest networks need a sign-in page, called a captive portal.',
'Same phone|Works on data|If the plan allows, compare one public test page on cellular and Wi-Fi. Keep the test page the same.',
'Guest Wi-Fi|Sign-in required|Check the network name with the venue. Look for Android’s network sign-in prompt. Stop at unexpected credential or certificate requests.',
'After sign-in|Page loads|After the user accepts the verified venue’s terms, retry that page on Wi-Fi and then the schedule. If just the work app fails, check its work connection.',
'Another phone also fails only on this Wi-Fi. What has the strongest support?',
'Look for the shared condition across both tests.',
'A guest network issue|Two devices isolate the problem to one network. Report the time and network name to the venue.',
'A single corrupted app cache|The comparison used a public web page on both phones.',
'A broken cellular plan|The page loaded with cellular data.')
mobileLesson('android7','Read an Android update report','version',
'“Settings says up to date. Our dashboard still asks for a newer security patch.”',
'Android version, security patch level and Google Play system update are separate fields. The latest available release for this model may still fall short of an organization’s required patch date.',
'Policy minimum|May 1|Ask which field the rule checks and record the year. Here it requires a May 1 security patch in the current year.',
'Security patch|April 5|Search Settings for Android version. Read the security patch field. A May Google Play system update would answer a different question.',
'Update check|None offered|Check model support, rollout status and pending restarts. If no supported path meets the rule, document the gap for the device team.',
'The phone restarts and the security patch now says May 5. What closes the ticket?',
'Local state and the management report may update at different times.',
'Get a fresh device report and retest access.|The local date meets this rule. Verify the service received it and the original task works.',
'Quote the Android major version.|The rule uses a security patch date.',
'Assume the dashboard updates instantly.|Check the report time before drawing that conclusion.')
mobileLesson('android8','Why an app update is waiting','update',
'The same app updated on the office bench, but three scanners are still on the old build.',
'Managed Google Play app updates can wait for conditions like network availability, charging and the app leaving the foreground. An app in the foreground is the one on screen. Update priority and maintenance rules matter too.',
'Bench unit|Charging • idle|Compare versions on identical models. Confirm the target release is available to the same group first.',
'Shift units|In active use|Check the app update mode and permitted maintenance time. The devices run their scanner app all shift.',
'One spare|Updated at rest|Run a spare through the approved window on power and Wi-Fi with the app closed. Confirm both the version and a test scan.',
'Which evidence would show the update worked for a picker?',
'Successful installation and a functioning workflow are separate checks.',
'The new version and an accepted sample scan|That checks deployment and useful behavior together.',
'The device is charging.|Power supports updates but says nothing about installation.',
'The approved app list changed.|Availability alone cannot confirm the version actually running.')
mobileLesson('android9','Choose a shared scanner setup','provision',
'A warehouse owns 30 scanners. Each passes to another worker every six hours.',
'Android Enterprise includes personal work profiles, fully managed company devices and dedicated devices built for a narrow job. Device ownership and whether personal use is allowed guide the choice. Worker sign-in remains a separate design decision.',
'Ownership|Company|Confirm the devices belong to the warehouse, are for work only and may be managed as whole devices.',
'Allowed tasks|Scan + help|A dedicated device can expose a small set of approved apps. Include how workers get help when a label fails.',
'Handoff|New session|Test that one worker can end a shift and the next sees no previous orders. Locking down the launcher alone does not clear app sessions.',
'Which requirement calls for an app-level sign-out test?',
'The same physical scanner serves several people.',
'The next worker must not see previous orders.|A managed device can still have a signed-in app.',
'The scanner should show only approved apps.|A launcher test can verify which apps appear. It cannot show whether accounts stay signed in.',
'The device belongs to the company.|This informs enrollment, but says little about the app session.')
mobileLesson('android10','Read desired and applied policy','policy',
'An administrator saved policy 19. A pilot phone still shows yesterday’s settings.',
'A policy is a set of intended rules. An Android Management API device report can show the applied policy name and version, a last report time and details of rules that were not met. Compare versions only within the same policy.',
'Assigned|Floor • 19|Match the device and assigned policy name. Confirm the change was saved at 09:15, after version 18.',
'Last report|09:03 • v18|This report predates the edit. Check connectivity, allow a new report and avoid another change until evidence arrives.',
'New report|09:30 • v19|Review any rule-specific failure and test the real behavior. Seeing version 19 does not prove every setting is supported.',
'Version 19 is current but one restriction reports unsupported. What is next?',
'One unsupported setting can coexist with a current policy version.',
'Check the model, OS and management mode for that restriction.|A rule may require capabilities this cohort lacks. Test a supported alternative in a pilot.',
'Publish a fresh policy version for every affected device.|A newer number cannot add a missing capability.',
'Treat the current version as proof of compliance.|The rule-level failure still needs an owner.')
mobileLesson('android11','Set an update stop rule','update',
'Two of 40 pilot scanners lose the ability to submit an order. The rollout dashboard says 100% installed.',
'A rollout gate is a rule agreed before deployment that says when to continue or stop. Count successful work as well as installations. A small trial can expose a serious fault even with perfect delivery.',
'Installation|40 of 40|All pilot devices received the app. This answers the delivery question only.',
'Task success|38 of 40|Two failed submissions out of 40 tests is 5%. Confirm both used unique pilot devices and comparable orders.',
'Stop threshold|Over 2% fail|Hold expansion. Keep a working spare pool available, preserve non-sensitive error times and test a supported fix with the pilot.',
'One failure remains after a fix. The same 40 devices were retested. Should the rollout proceed?',
'Divide failed submissions by the total tested, then compare to the agreed limit.',
'Hold. One in 40 is 2.5%.|The failure rate still exceeds 2%. Keep the agreed rule even when the trend improves.',
'Proceed. One in 40 is 1%.|One in a hundred would be 1%. Divide 1 by 40.',
'Proceed because all devices installed.|The stop rule measures failed tasks.')
mobileLesson('android12','Design a reliable kiosk shift','kiosk',
'Build a plan for a depot with 60 shared check-in tablets. A broken shift change blocks trucks at the gate.',
'A kiosk keeps a device focused on one job. A safe rollout also needs an approved maintenance route, an offline procedure and a way to protect one visitor’s details from the next. Use only invented visitors for tests.',
'Coverage|3 depots|Pilot one tablet at each depot. Test scanner, network, help route and overnight maintenance under real shift conditions.',
'Failure drill|Network lost|Observe how the app marks an unsent check-in. On a test unit, verify a retry creates only one record and the next visitor sees a clean screen.',
'Release gate|Privacy first|Stop at any shared record or duplicate. Keep a staffed fallback available and assign an owner for recovery before expanding.',
'The app recovered and submitted exactly once, but the next visitor sees a previous name. What do you do?',
'The gate includes both correct submission and privacy.',
'Stop and verify session cleanup in the pilot.|A successful retry solves only one part. Recheck every depot before expanding.',
'Proceed because there was no duplicate.|A visible prior name breaks the privacy gate.',
'Shorten screen timeout and restart the rollout.|A timed lock does not prove that the previous session was cleared.')

mobileLesson('ios1','Why does it only work on Wi-Fi?','data',
'“Maps works outside the office. My dispatch app says offline until I get home.”',
'Cellular data carries internet traffic over the mobile network. An iPhone can allow cellular data for one app and limit another to Wi-Fi. A signal icon alone cannot tell you which apps have access.',
'Wi-Fi test|Dispatch OK|Ask whether the same screen loads on Wi-Fi. Test a fresh item so you know the app is getting new data.',
'Cellular test|Web page OK|With the user’s consent and an appropriate data plan, try a small public page away from Wi-Fi. Avoid a page that might already be saved.',
'Dispatch app|Data off|Under Settings → Cellular or Mobile Data, find the app. Explain possible data charges. If approved, enable only the requested app and try a new dispatch.',
'Every app fails away from Wi-Fi. Where would you look before changing an individual app?',
'Ask which setting all these apps depend on.',
'Cellular service and the phone’s main data switch|That checks a shared cause. Verify coverage and the active line too.',
'Dispatch notification sounds|A tone cannot explain why a web page fails.',
'The dispatch app alone|Several unrelated apps fail under the same condition.')
mobileLesson('ios2','Find a quiet Focus','focus',
'“My alerts go quiet at 9 each morning. The messages are there when I open the app.”',
'Focus is a set of rules for when alerts may interrupt someone. A schedule can start a Focus at a certain time. The app may receive a message normally while the phone quietly puts its alert away.',
'App alerts|Allowed|In Settings → Notifications, find the app. Check whether alerts are allowed. Confirm the time of a fresh message.',
'Active Focus|Work • 09:00|Look in Control Center for the active Focus. In Settings → Focus, inspect the schedule and whether the list allows or silences selected apps.',
'Approved app|Alert visible|Ask which alerts should break through. Adjust the appropriate list with consent. Send a test while Work Focus stays on. Check a quiet app stays quiet too.',
'This Focus uses an “Allow Notifications From” list. One approved app is missing. What is the smallest change?',
'Preserve the user’s quiet hours for other apps.',
'Add the approved app to that list.|This permits the desired exception. Confirm the app’s own notifications are enabled too.',
'Remove the whole schedule.|That changes how every other app behaves.',
'Add the app to a silence list.|A silence list does the opposite of the requested exception.')
mobileLesson('ios3','Trace a silent microphone','mic',
'“People can hear me on calls, but the meeting app gets no sound.”',
'Microphone permission lets an app use a microphone. The meeting’s mute button and the selected audio device also matter. Try one change at a time so you know which one helped.',
'Audio route|Phone selected|Check the app’s mute button and whether a paired headset is taking the audio. Use a private test meeting.',
'Meeting app|Mic off|Look in Settings → Privacy & Security → Microphone. Locate the meeting app. If missing, try its audio test to trigger a request.',
'Test meeting|Meter moves|With consent, allow this app and repeat the test. Confirm the other person hears a harmless phrase. Never collect a real meeting recording.',
'Mic access is allowed, but the meeting shows a crossed-out microphone. What next?',
'Permission makes audio possible. The app still chooses when to send it.',
'Check meeting mute and the selected input.|An app can be permitted and still muted.',
'Ask for access to both video and audio.|The camera handles video. It cannot unmute the microphone.',
'Arrange a replacement microphone immediately.|First isolate the app and any connected audio device.')
mobileLesson('ios4','Make room without deleting drafts','storage',
'“I need space for an update. Can I keep my documents?”',
'Offload App removes an app’s installed software while keeping its documents and data on the phone. Delete App also removes its associated local data. Reinstalling an offloaded app depends on it still being available.',
'Free space|0.4 GB|Open Settings → General → iPhone Storage. Find a little-used app. Verify important files are safely backed up before making changes.',
'App size|1.8 GB|Read the size of the app separately from Documents & Data. The software itself is the main space you can expect to recover by offloading.',
'Documents|3.1 GB|Check that reinstallation is possible and allowed. With approval, choose Offload App. Recheck available space after it updates.',
'Roughly how much space would offloading this app free?',
'Which part stays on the phone?',
'About 1.8 GB|Offloading removes the software. Actual reported gains can vary.',
'About 4.9 GB|That total includes the documents the person wants to keep.',
'About 3.1 GB|This is the size of the retained documents.')
mobileLesson('ios5','Read a configuration profile','config',
'“My Wi-Fi settings changed after I joined the company.”',
'A configuration profile is a package of settings. Each section can describe a service such as Wi-Fi or a work connection. Management software can install these packages, and removing one may also remove access or associated data.',
'Settings|General|Open Settings → General → VPN & Device Management. If there is no relevant profile, ask how the phone joined the work network.',
'Profile|Office network|Compare the organization and purpose with instructions from a known IT contact. Keep account names and identifiers out of notes.',
'Wi-Fi entry|Managed|If the entry matches the symptom, record when it appeared and which network is affected. Ask the profile owner to check its assignment.',
'An unfamiliar message asks the user to install a second profile. How should support respond?',
'Configuration changes need a trusted source.',
'Verify through an established support channel first.|A familiar-looking label alone cannot prove who sent it.',
'Install it because it says Office.|Anyone can choose a convincing display name.',
'Remove every existing profile.|That could disrupt unrelated services and remove work data.')
mobileLesson('ios6','Separate ownership from supervision','apple',
'“Both devices belong to the company. Why does a restriction apply to only one?”',
'Supervision is a device state that gives an organization additional management options. Enrollment connects the device to a management service. A purchase record alone does not tell you the device’s current state.',
'Inventory|Both owned|Check the inventory record and confirm the two phones are meant for the same job.',
'Enrollment|Both active|Review enrollment method and supervision state for each. Automated Device Enrollment on iPhone enables supervision. Other methods can differ.',
'Restriction|Requires supervision|Check the specific setting’s requirements. If supervision is missing, ask the deployment team to plan a supported transition and protect existing data.',
'The managed phone is unsupervised. Why might resending the same setting fail?',
'The setting needs a capability as well as an assignment.',
'This restriction requires supervision.|An assignment cannot supply the missing device state.',
'Every enrolled iPhone is supervised.|Management and supervision can be separate.',
'The purchase date creates supervision.|Ownership alone does not set up management.')
mobileLesson('ios7','Follow a managed app license','managed',
'A new employee can see a work app in the catalog but cannot install it.',
'A managed app is distributed or controlled by an organization. For apps using organizational licenses, the service must have a suitable license and assign it to the right user or device. Catalog visibility is only one step.',
'Group|Assigned|Verify which user or device is targeted and whether this enrollment supports the selected distribution method.',
'Licenses free|0|Check the correct organization location and the service’s license sync time. Ask its owner to reconcile assignments and obtain capacity if needed.',
'Pilot install|Opens|After a valid license is assigned, confirm installation and a sample sign-in. App availability and access to the service are separate.',
'The app opens, but the service refuses the account. Where should the next test focus?',
'Identify the last step that already worked.',
'Work sign-in and service entitlement|The app is installed. Confirm this account is allowed to use the service.',
'Buying a second copy immediately|Another install license will not grant a service role.',
'The storage needed for installation|Installation succeeded. The failure comes later.')
mobileLesson('ios8','Follow a document between apps','sharing',
'“I can open a work file in our editor, but my personal file app is missing from Share.”',
'Managed Open In lets an organization limit where managed documents can go. A work file may be allowed in an approved editor while personal destinations are excluded.',
'Source|Work mail|Use a harmless sample file provided for testing. Confirm the source app is managed.',
'Destination A|Work editor|Open the sample in the approved editor. Success shows the file type is usable there.',
'Destination B|Personal app|Check the rule for managed documents and the target’s status. Explain the approved way to complete the task and route any exception to the policy owner.',
'The written rule permits only managed destinations. What should the user do?',
'Keep the work file within its approved boundary.',
'Use the approved editor or request another managed app.|This supports the task and keeps the existing data boundary.',
'Move the work file through personal mail.|That crosses the same boundary the policy is meant to protect.',
'Remove the management profile.|That risks losing work access and associated data.')
mobileLesson('ios9','Is the right app using the VPN?','vpn',
'An internal page opens in the managed browser but fails inside the work scheduling app.',
'A virtual private network (VPN) provides a path to a private service. A per-app VPN can connect selected managed apps. Two apps on one phone can therefore take different paths.',
'Managed browser|Path works|Confirm the same internal service and test identity. Record the time and the action that succeeded.',
'Scheduling app|No connection|Check whether this is the managed version and whether its identifier is associated with the intended per-app VPN.',
'Pilot mapping|Path restored|Have the administrator test the corrected association on one phone. Retry the scheduling action. A later sign-in error is a separate clue.',
'Why is a public page opening on this phone insufficient proof of VPN health?',
'Which path does each page actually need?',
'Public traffic may never enter the private connection.|Test the internal destination from the affected app.',
'All phone traffic must use one path.|Per-app rules can route apps differently.',
'The public test proves the internal account is valid.|That page never checked the work identity.')
mobileLesson('ios10','Follow a pending management command','push',
'A settings change reaches iPhones on cellular but remains pending on the office network.',
'For a traditional Apple management command, the service uses Apple Push Notification service (APNs) to prompt the device to check in. The device then contacts management for work. A delivered push and a completed command are separate events.',
'Command|Queued 10:00|Record the command time. A queued item describes work waiting at the service.',
'Office network|No new contact|Compare a pilot on an approved alternate network. Ask the network team to verify required Apple and management endpoints on the office network.',
'Alternate path|Acknowledged|Check the resulting setting on the same device. Share the network difference, time and outcome. Confirm again on office Wi-Fi after repair.',
'The alternate path works. Can you conclude a specific APNs endpoint was blocked?',
'Changing networks changes several parts of the path at once.',
'No. Verify both push and management connectivity.|The comparison narrows the failure but does not isolate one endpoint.',
'Yes. Only APNs can differ.|Routing and access to management may also differ.',
'Yes. A queued item proves the phone connected.|A service can queue work while a phone is offline.')
mobileLesson('ios11','Separate deferral from enforcement','enforce',
'A supervised iPhone update pilot has a release date and a deadline. The service desk treats them as the same event.',
'A deferral controls when a release is offered to users. Enforcement can target a supported release by a specified time. Their interaction depends on platform support and the management method. Inspect the effective update declaration.',
'Target version|Approved build|Verify hardware eligibility, the target release and that the management method supports the intended action.',
'Deadline|Local 18:00|Confirm the time interpretation on a test device. Tell users when to expect a restart and how to get support.',
'Status|Low storage|Check reported progress and errors, then validate the installed version. Help affected users prepare space and power before the deadline.',
'The deadline passed. Three eligible phones still report low storage. What is the defensible status?',
'Intended time and installed state answer separate questions.',
'Three installations still need remediation.|Record the affected count and arrange supported recovery, then verify new reports.',
'Complete because time elapsed.|A deadline cannot prove those phones installed the release.',
'Unsupported because they are late.|The devices are eligible. The reports identify a storage problem.')
mobileLesson('ios12','Plan an update across time zones','enforce',
'Plan an update for 240 supervised phones at two clinics. Each clinic needs a working intake device at all times.',
'An update plan must keep the service available while devices restart. Divide phones into groups that can cover each other. A safe recovery plan can use ready spares and a pause on further deployments.',
'Pilot|2 per clinic|Test representative hardware and the intake app in both regions. Confirm local clocks, charging, network access and available storage.',
'Coverage|1 spare per site|Agree on a minimum number of working devices with each clinic. Stagger deadlines and keep a verified spare outside the active batch.',
'Exit check|Intake saved|Confirm the target version and a fictional intake record at both sites. Pause further groups if either site fails. Escalate compatibility issues to the app owner.',
'Both pilot groups updated, but one clinic cannot save records. How should you proceed?',
'The service goal is a working intake process at each site.',
'Hold later groups and activate local fallback.|Keep a usable device at the clinic and validate a supported fix before expanding.',
'Push the rest because versions match.|Matching versions do not prove the workflow still works.',
'Promise an operating system downgrade.|That recovery may be unavailable. Use a verified fallback instead.')

mobileLesson('mdm1','Who owns the phone?','provision',
'“Can I get my work apps on my own phone without handing over the whole thing?”',
'Mobile device management (MDM) lets an organization send settings and apps to enrolled devices. Enrollment connects a device to that service. A personal phone and a company kiosk call for different levels of control.',
'Owner|Employee|Ask who owns the device and whether participation is optional. BYOD means “bring your own device.” Read the organization’s privacy notice together.',
'Work need|Mail + calendar|List the required work tasks. On a supported personal Android phone, a work profile separates work apps and data. Apple offers User Enrollment for supported personal iPhone setups.',
'Exit plan|Work only|Check what the organization can see and remove for that exact method. Explain the exit plan. Get informed consent before enrollment.',
'Which option fits an employee’s own Android phone when personal use must continue?',
'Look for a separate space for job apps.',
'A supported personal work profile|This matches personal ownership. Confirm policy requirements and explain visibility first.',
'A dedicated single-app kiosk|That suits company equipment with one narrow job.',
'Full management of a work-only device|The person owns this phone and plans to keep using it privately.')
mobileLesson('mdm2','Try a change with a small group','plan',
'A team wants a new shift app on 500 phones by Friday. How do you find a problem before it reaches everyone?',
'A pilot is a small first rollout. Choose people and devices that represent the real mix of models, connections and tasks. Decide how to recognize a failure and who can pause the next group.',
'Fleet|500 phones|A fleet is the set of devices you manage. List the platforms, shifts and locations. Include a busy branch and a low-bandwidth site.',
'Pilot|10 phones|Assign the release to ten representative test units. Agree that all ten must open the app and submit a sample shift before widening.',
'Work test|9 of 10|A phone installed the app but could not send a shift. Pause expansion. Record the failed step and arrange a fallback for the affected worker.',
'What would make the next group eligible under this pilot rule?',
'The team defined success before rollout.',
'Fix the failure and verify all ten can submit.|A real task checks more than install status. Keep monitoring the next group.',
'The calendar reaching Friday|A deadline cannot substitute for the work test.',
'A dashboard confirming all ten installations|An installed app may still fail at submission.')
mobileLesson('mdm3','Check how fresh a report is','compliance',
'“I updated yesterday. Why does the portal still say I’m behind?”',
'Compliance describes whether a device meets a set of rules. A check-in is contact between the device and management. A dashboard may show an older evaluation even after the phone changes.',
'Last check-in|Monday 08:00|Read the date, time zone and device identity before the status color. The report is a snapshot from a particular moment.',
'Update finished|Tuesday 14:00|Match the installed version to the exact rule. The report came before this change, so it cannot confirm Tuesday’s result.',
'New evaluation|Wednesday 09:00|On an approved network, use the supported sync action. Wait for a newer evaluation. Check the failing rule again, then retry the original task.',
'The phone now checks in, but the rule still shows Monday’s evaluation. What can you safely report?',
'Contact time and evaluation time are different fields.',
'Contact resumed. The latest compliance result is still pending.|Get a current rule evaluation before promising access.',
'The fresh check-in confirms the device meets all current rules.|A successful sync does not evaluate every condition instantly.',
'Monday’s evaluation confirms the phone still needs an update.|An old evaluation cannot tell you Tuesday’s outcome.')
mobileLesson('mdm4','Return a personal phone safely','retire',
'Someone is leaving the company and keeping their own phone. Work access must end without disturbing personal photos.',
'Retirement is a management action intended to remove organizational management and associated work data according to the enrollment type. Its exact effects vary. Account access and data already copied elsewhere need separate review.',
'Request|Approved exit|Verify authorization, device identity and personal ownership. Confirm which work records need to be retained and who owns that task.',
'Scope|Work data|Check the documented behavior for this enrollment. Coordinate the approved work-only removal and account access changes with the responsible teams.',
'Receipt|Awaiting contact|A queued action can remain pending offline. Verify completion separately, confirm the original work access is closed and document exceptions.',
'The phone is offline when the employee leaves. Which note is accurate?',
'A submitted request and a completed action are different events.',
'Work removal pending. Confirm account access closure separately.|Track both outcomes and assign an owner until the offline device is accounted for.',
'Exit complete. The submission receipt confirms local cleanup.|An offline phone may not have received the command.',
'Exit blocked. Account closure must wait for device contact.|Account access and on-device cleanup are separate responsibilities.')
mobileLesson('mdm5','Match Apple enrollment to the job','apple',
'A designer brings an iPhone. A new reception iPhone arrives from a company purchase. Both need a scheduling app.',
'Apple User Enrollment is designed for personal devices and limits management scope. Automated Device Enrollment supports organization-owned devices and can establish supervision during setup. Check service prerequisites and device eligibility.',
'Personal phone|Designer|List required managed apps and privacy constraints. Confirm support for account-driven User Enrollment and the required Managed Apple Account.',
'Front desk|Company|Check organizational assignment and setup readiness for Automated Device Enrollment. Confirm any supervision-only requirements.',
'Acceptance|Both tested|Verify scheduling works on each type. Separately check that the personal phone’s documented visibility and exit behavior match the notice.',
'Which new requirement should trigger a review of the personal-device plan?',
'Look for a control requiring a stronger management state.',
'A restriction requiring supervision|User Enrollment is limited. Consider company-provided hardware for this job.',
'A guide explaining work app icons|A clearer guide helps any enrollment.',
'A support contact after sign-in|A help contact does not require broader device control.')
mobileLesson('mdm6','Trace a missing assignment','report',
'Dispatch works on nine tablets. The tenth is missing the configuration entirely.',
'An assignment links an app or policy to a target. That target can be a user group or a device group. A filter can narrow it further. Check what the service intended to deliver before testing the network.',
'Target group|Depot devices|Confirm that this is a device assignment. Matching the signed-in worker to a group cannot prove membership of the physical tablet.',
'Eligibility|Model excluded|Review the evaluated assignment for the tablet. Ask why this model is excluded before proposing a change.',
'Test group|Supported unit|With approval, test on an eligible spare. Check that assignment appears, the device checks in and dispatch gets the intended configuration.',
'The tablet is excluded by the model filter. Will repeated syncs alone deliver this assignment?',
'Sync retrieves work intended for the device.',
'No. Review the exclusion and compatibility first.|An excluded device stays outside scope until the relevant condition changes.',
'Yes. A complete sync overrides group filters.|The number of syncs does not change eligibility.',
'Yes. The worker has a dispatch account.|This policy is assigned to devices, with a model condition.')
mobileLesson('mdm7','Separate settings from access','compliance',
'“The phone has the required passcode, but work mail still refuses to open.”',
'Configuration sets or requests a device behavior. Compliance evaluates requirements. An access policy can use that result alongside identity and other conditions when someone signs in.',
'Configuration|Passcode set|Confirm the setting is present without asking the person for the passcode. One configuration is only part of the picture.',
'Compliance|OS too old|Read the newest evaluation. Here the device meets the passcode rule but misses the minimum operating system version.',
'Sign-in|Access denied|Ask an authorized identity administrator to confirm which access rule applied. Coordinate a supported update, new evaluation and fresh sign-in.',
'The new report is compliant but sign-in is still blocked. What evidence matters next?',
'An access decision may consider several conditions.',
'The fresh sign-in result and applied access rules|Correlate the time, account and managed device with the identity team.',
'An older compliance report archived before the update|It can explain yesterday’s denial. Look at the new sign-in for today’s result.',
'The system version on an unrelated device|A comparison is helpful after you know which condition actually blocked this sign-in.')
mobileLesson('mdm8','Resolve two conflicting settings','report',
'A pilot tablet belongs to both Training and Retail. One profile asks for a two-minute timeout, another asks for five.',
'Multiple assignments can disagree. Precedence and conflict handling vary by platform and setting. Use the service’s per-setting report and the actual device behavior to learn what happened.',
'Training|2 minutes|Identify the policy owner and why this limit exists. Check whether the rule defines a maximum or a precise value.',
'Retail|5 minutes|Compare both assignments on one device. Confirm the service actually flags a conflict and that both profiles affect the same setting.',
'Pilot result|Conflict|Have both owners agree on one outcome for overlapping devices. Test a scoped change, wait for fresh reports and measure the resulting lock behavior.',
'Which evidence would best support closing this conflict?',
'Check intended assignment, current report and observed behavior.',
'The approved policy applies and the tablet locks as intended.|Validate the overlapping cohort and one unaffected comparison device.',
'The newer profile is listed first in the console.|Display order cannot establish precedence.',
'The team expects the shorter timeout to take precedence.|Different controls can resolve conflicts differently. Test what the device does.')
mobileLesson('mdm9','Respond to a missing personal device','retire',
'A contractor reports a missing personal phone with work mail. The console shows its last contact two days ago.',
'A lost device has both an access risk and a data risk. Immediate identity actions may be possible while device commands wait for connectivity. Follow the incident process and stay within the authorized scope.',
'Reported|09:20|Verify the caller through an approved channel. Record the estimated loss time, ownership and work services involved. Notify the responsible incident team.',
'Account access|Action assigned|Ask the identity team to apply the approved containment steps and verify them. Record the time and any limits on existing sessions.',
'Device action|Offline|Confirm the enrollment type and approved work-data response. Track delivery and residual risk. Avoid promises about local data without evidence.',
'Identity access is restricted but the phone remains offline. Which risk still needs tracking?',
'Remote access and already-downloaded content behave differently.',
'Work data already stored on the device|Record uncertainty and a follow-up owner. Local copies may still exist.',
'How long the device took to enroll last year|Historical setup speed does not indicate whether today’s work data remains on the device.',
'No remaining risk after account access is restricted|One confirmed control cannot prove local work data was removed.')
mobileLesson('mdm10','Measure a rollout honestly','plan',
'A report celebrates 98 successful installs out of 100 checked devices. The target group actually contains 125.',
'Every percentage needs a denominator, the count you divide by. A rollout report should show coverage of the whole target as well as success among devices that responded. Missing reports can hide a blocked site.',
'Target|125|Freeze the target list and the reporting window. Count each eligible device once.',
'Responded|100|100 divided by 125 gives 80% coverage. The other 25 devices are unknown. Keep them separate from confirmed failures.',
'Installed|98|98 divided by 100 gives 98% among respondents. The other two reported failures. Across the full target, only 98 divided by 125, or 78.4%, is confirmed installed.',
'How should the team describe deployment to the entire target group?',
'Use all 125 devices as the denominator.',
'78.4% confirmed installed, 2 failures and 25 unknown|That keeps the missing reports visible. Follow up by site and last contact.',
'98% of the fleet installed|That figure leaves out the 25 devices with no report.',
'27 confirmed failures|Only two failures were observed. The other 25 are unknown.')
mobileLesson('mdm11','Reconstruct a compliance outage','compliance',
'At 10:10, a support queue fills with blocked mobile sign-ins. A minimum-version policy changed ten minutes earlier.',
'Build a time-ordered incident record. Separate observed events from explanations. Compare affected devices to a similar unaffected group. A timing match suggests where to investigate but cannot establish cause on its own.',
'10:00|Rule changed|Capture the approved change, effective scope and old and new requirements. Use one time zone for every log.',
'10:07|Pilot blocked|Compare current compliance results and applied sign-in policies for one affected and one unaffected test device. Match model and enrollment where possible.',
'10:20|Scope mismatch|The reviewed report includes a group outside the pilot. Ask the change owner for an approved scope correction, then verify both cohorts and monitor new sign-ins.',
'What would most strongly support the scope diagnosis?',
'Use a comparison and a measured response to one approved change.',
'Out-of-scope devices recover while the intended pilot still follows its rule.|Check fresh evaluations and the sign-in reason. Keep competing explanations in the incident notes.',
'The first complaint arrived after 10:00.|Timing alone cannot tell which policy blocked access.',
'An earlier change by the same administrator caused a similar incident.|History suggests a hypothesis, but current evidence must connect this rule to these denials.')
mobileLesson('mdm12','Design a mixed mobile fleet','setup',
'Plan enrollment for 80 personal Android phones, 40 personal iPhones and 20 company-owned kiosks. Your support team can handle four pilot users a day.',
'A deployment plan connects ownership, management scope, support capacity and a safe exit. Plan for a lost device and an ordinary departure. Test each platform separately before combining results.',
'Cohorts|3 groups|Group devices by ownership and task. Compare Android work profiles, Apple User Enrollment and dedicated Android management for the company kiosks. Validate prerequisites first.',
'Pilot|2 per group|Six enrollments require at least two days at four per day. Schedule support and collect consent. Test app access, privacy expectations and exit behavior on test units.',
'Expansion|Gate by group|Pause the affected cohort if a privacy or work test fails. Name a support owner, a fallback and a way to verify fixes. Track pending devices separately.',
'One personal iPhone unexpectedly requests broader management than documented. What is the right response?',
'The privacy notice and actual enrollment experience must match.',
'Pause that cohort and validate the enrollment path before asking for consent.|Check targeting and prerequisites, correct the plan and retest on a clean pilot device.',
'Proceed with this pilot and review the permission notice before the full rollout.|A small pilot exists to catch exactly this issue. A participant still needs an accurate notice.',
'Ask all iPhone users to accept the broader method so the support process stays uniform.|A simpler support process cannot justify broader access than the agreed scope.')


// Projects are optional, self-assessed deliverables. Their templates contain fictional data only.
const mobileProjects={
 android:['Shift handoff and recovery plan','Draw the flow from arrival to check-in, including the previous visitor’s exit and the offline path.','Write a test table for two visitors at each depot. Include a dropped connection after submission and a restart between visitors.','Define who can take a tablet out of service, who checks for duplicate arrivals and how a staffed desk keeps the line moving.','Pass if every depot can account for both check-ins exactly once, the second visitor sees no first-visitor data and the desk can continue during an outage.'],
 ios:['Clinic update schedule','Draft local update windows for two time zones. Include each region’s UTC offset on the test date and one conversion to UTC.','Make a table of planned coverage during each restart. Assign a tested spare at each clinic and a named role to confirm the handoff.','Design one fictional intake transaction per clinic. Include a failure scenario and who pauses the next group.','Pass if each interval meets the site minimum, the time conversions agree and both clinics prove they can save and retrieve a new record.'],
 mdm:['Mixed-fleet enrollment proposal','Create a three-row matrix with ownership, enrollment method, visible data, approved actions, prerequisites and exit checks.','Schedule two tests per cohort across the first two days, including consent and a clear route for opting out of personal-device use.','Write a privacy notice in plain language and a stop rule for an unexpected permission prompt. Plan separate access and local-data checks for an offline departure.','Pass if all 140 devices have an eligible plan, support handles at most four pilot users a day and each group has a tested fallback and a responsible owner.']
}
function mobileWorksheet(l){
 const [title,...criteria]=mobileProjects[l.track]
 return ['# '+title,l.lead,'Use fictional records only. Work on a copy. This exercise is self-assessed.','## Brief',...l.clues.map(([k,v,n])=>'**'+k+' · '+v+'**\n\n'+n),'## Your plan',...criteria.slice(0,-1).map((s,i)=>'### '+(i+1)+'. '+s+'\n\n_Write your answer here._'),'## Acceptance test',criteria.at(-1),'## Evidence and unresolved risks','_List test results, assumptions and a follow-up owner for each open risk._','## Further reading',mobileRefs[l.ref]].join('\n\n')
}
function mobileProject(l){
 if(l.num!==12)return ''
 const [title,...items]=mobileProjects[l.track]
 return `<section class="panel mobProject"><span class="eyebrow">${I('grid')} Optional project · Self-assessed</span><h2>${esc(title)}</h2><p>Save a worksheet, then open the Markdown file in any text editor. Use made-up records.</p><ol>${items.slice(0,-1).map(it=>' <li>'+esc(it)+'</li>').join('')}</ol><p><strong>Check your work</strong> · ${esc(items.at(-1))}</p>${btn('mobile-worksheet '+l.id,I('download',17)+'Download worksheet')}</section>`
}
let mobileSessions={}
function mobileResetAll(){mobileSessions={}}
function mobileState(l){return mobileSessions[l.id]??={step:0,pick:-1,hint:false}}
function mobileSearch(query){
 const str=query.trim().toLowerCase()
 if(!str)return ''
 const matches=mobileLessons.map(l=>{
   const keys=[l.title,l.track+' '+mobileTracks[l.track][0],l.concept+' '+l.lead+' '+l.clues.flat().join(' ')]
   return [l,keys.findIndex(s=>s.toLowerCase().includes(str))]
 }).filter(([,weight])=>weight!==-1).sort(([,a],[,b])=>a-b)
 return matches.slice(0,4).map(([l])=>goBtn('mobile/'+l.id,I('phone')+'<div class="grow"><strong>'+esc(l.title)+'</strong><small>'+mobileTracks[l.track][0]+' · '+stages[l.stage]+'</small></div>','qrow')).join('')
}
function mobileIndex(){
 const done=Object.keys(db.mobile).length, next=mobileLessons.find(l=>!db.mobile[l.id]&&l.stage>=db.levelStart)||mobileLessons.find(l=>!db.mobile[l.id])
 const panels=Object.entries(mobileTracks).map(([key,[title,desc,tint]])=>{
  const list=mobileLessons.filter(l=>l.track===key),n=list.filter(l=>db.mobile[l.id]).length
  const first=list.find(l=>!db.mobile[l.id])||list[0]
  return `<section class="panel mobPath" style="--tint:${tint}">
    <div class="between"><span class="mobMarker">${I(key==='mdm'?'sliders':'phone',21)}</span><small>${n} of 12 complete</small></div>
    ${bar(n,12,tint)}<h2>${title}</h2><p>${desc}</p>
    ${goBtn('mobile/'+first.id,'<span class="grow"><small>'+(n===12?'Review':n?'Up next':'First lesson')+'</small>'+esc(first.title)+'</span>'+I('right',18),'mobFirst')}
    ${goBtn('mobile/'+key,'Browse '+(key==='mdm'?'MDM':title)+' lessons '+I('arrow',17),'textbtn')}
  </section>`
 }).join('')
 return `<section class="mobHero">${glimmers(11)}<div><span class="eyebrow">${I('phone',17)} ${done} of 36 lessons · 12 tickets</span><h1>Mobile academy</h1>
   <p>Learn to support a phone, one setting at a time. Follow the clues, then fix a ticket on a simulated device.</p>
   <div class="actions">${next?goBtn('mobile/'+next.id,(done?'Continue':'Start learning')+I('arrow',18),'primary'):goBtn('progress','View progress','primary')}${goBtn('phones',I('layers',17)+'Practice tickets')}</div></div></section>
  ${section('Choose a topic')}<div class="mobPaths">${panels}</div>
  <p class="mobNote">New to support? Start with Android lesson 1. The phone and admin console are simulations. No device setup or accounts needed.</p>`
}
function mobileTrackList(key){
 const [title,desc,tint]=mobileTracks[key]
 const list=mobileLessons.filter(l=>l.track===key)
 return `<article class="mobList" style="--tint:${tint}">${back('mobile','Mobile academy')}
 <div class="mobTopic panel"><div><span class="eyebrow">${list.filter(l=>db.mobile[l.id]).length} of 12 complete</span><h1>${title} lessons</h1><p>${desc}</p></div>${phoneSketch(key)}</div>
 ${[1,2,3,4].map(i=>section(stages[i])+'<div class="mobRows">'+list.filter(l=>l.stage===i).map(l=>goBtn('mobile/'+l.id,
  `<b>${db.mobile[l.id]?I('ok'):String(l.num).padStart(2,'0')}</b><span class="grow">${esc(l.title)}<small>${l.num<=4?'Lesson + practice ticket':l.num===12?'Lesson + project':'Case study'} · ${db.mobile[l.id]?'Completed':'25 XP'}</small></span>${I('right',17)}`,'panel')).join('')+'</div>').join('')}</article>`
}
function mobileEvidence(l){
 const {step}=mobileState(l),os=l.track,admin=os==='mdm'
 return `<section class="panel mobEvidence"><div class="mobInspect"><span class="eyebrow">${I('search',17)} Explore the example</span>
  <h2>Tap each clue to see what it means</h2>
  <div class="mobSignals ${os}">${l.clues.map(([key,value],i)=>`<button type="button" aria-pressed="${step===i}" data-act="mobile-clue ${l.id} ${i}"><b>${i+1}</b><span class="grow"><small>${esc(key)}</small>${esc(value)}</span>${I('right',17)}</button>`).join('')}</div>
  </div><div class="mobReason">
   <div class="mobDrawing" aria-hidden="true">${mobileClueArt(l,step)}<div><span>${admin?'Report':'Phone'} · ${step+1} / 3</span><strong>${esc(l.clues[step][0])}</strong></div></div>
   <div aria-live="polite" class="mobMeaning">${mobileMeter(l,step)}<p>${esc(l.clues[step][2])}</p></div>
   ${step<2?btn('mobile-clue '+l.id+' '+(step+1),'Next clue '+I('arrow',16),'textbtn'):btn('mobile-jump '+l.id,'Try the decision '+I('down',16),'textbtn')}
  </div></section>`
}
function mobileCheck(l){
 const state=mobileState(l),choice=l.answers[state.pick],ok=choice?.[2],done=db.mobile[l.id]
 return `<section class="panel mobDecision"><div class="between"><span class="eyebrow">${I(done?'ok':'target',17)} ${done?'Completed':'Your decision · 25 XP'}</span>
 ${btn('mobile-hint '+l.id,I('lamp',17)+(state.hint?'Hide hint':'Show hint'),'textbtn')}</div>
 <h2 id="mobQuestion" tabindex="-1">${esc(l.question)}</h2>
 ${state.hint?'<p class="mobHint">'+esc(l.hint)+'</p>':''}
 <div class="mobAnswers">${l.answers.map(([answer,why,pass],i)=>`<button type="button" aria-pressed="${state.pick===i}" data-act="mobile-answer ${l.id} ${i}" class="${state.pick===i?(pass?'mobGood':'mobRetry'):''}"><b>${state.pick===i?I(pass?'check':'review',17):'ABC'[i]}</b>${esc(answer)}</button>`).join('')}</div>
 <div role="status" tabindex="-1" id="mobResult">${choice?`<p><strong class="${ok?'success':'gold'}">${ok?'You got it.':'Try again.'}</strong> ${esc(choice[1])}</p>`:''}</div></section>`
}
function mobileRead(l){
 const [name,,tint]=mobileTracks[l.track],ticket=phoneCases.find(t=>t.id===l.ticket),shot=phonePhotos[l.ticket]
 const ref=mobileRefs[l.ref],origin=ref.includes('apple.com')?'Apple':ref.includes('microsoft.com')?'Microsoft':'Google'
 const next=mobileLessons[mobileLessons.indexOf(l)+1]
 const direct=l.num<=4
 return `<article class="mobRead" style="--tint:${tint}">
  <div class="between">${back('mobile/'+l.track,name+' lessons')}${goBtn('mobile','All topics','textbtn')}</div>
  <div class="mobIntro"><span class="eyebrow">${name} · ${stages[l.stage]} · ${l.num} of 12</span><h1>${esc(l.title)}</h1>
   <p class="mobLead">${esc(l.lead)}</p><p>${esc(l.concept)}</p></div>
  ${mobileEvidence(l)}
  <div class="mobTools">${shot?btn('mobile-photo '+l.id,I('open',16)+'View simulator screenshot','textbtn'):''}<a class="moreSource" href="${esc(ref)}" target="_blank" rel="noreferrer noopener">Read more at ${origin} ${I('open',15)}</a></div>
  ${mobileCheck(l)}${mobileProject(l)}
  <aside class="panel mobPractice">
   ${shot?btn('mobile-photo '+l.id,'<img alt="Enlarge the practice screenshot" loading="lazy" src="'+shot+'">','mobThumb'):''}
   <div class="grow"><span class="eyebrow">${direct?'Try it yourself':'Related practice'} · ${phonePlatforms[ticket.os]}</span><h2>${esc(ticket.title)}</h2><p>${esc(ticket.request)}</p>
    ${goBtn('phones/'+ticket.id,I('phone',17)+(db.phones[ticket.id]?'Replay ticket':'Open practice ticket'),'primary')}</div></aside>
   <div class="actions mobNext">${goBtn('mobile/'+l.track,I('list',16)+'Lesson list')}${next?goBtn('mobile/'+next.id,'Next · '+esc(next.title)+I('arrow',17),'textbtn'):goBtn('mobile','All topics '+I('arrow',17),'textbtn')}</div>
   <small>Practice examples use fictional data. Real menu labels and available settings vary by version, model and organization.</small></article>`
}
function mobileView(id){
 const lesson=mobileLessons.find(l=>l.id===id)
 if(lesson)return mobileRead(lesson)
 return Object.hasOwn(mobileTracks,id)?mobileTrackList(id):mobileIndex()
}
function mobileAnswer(l,index){
 const option=l.answers[index]
 if(!option)return 0
 mobileState(l).pick=index
 if(!option[2]||db.mobile[l.id])return 0
 db.mobile[l.id]=true;award(25,'labs')
 return 25
}
function mobileAction(op,a,b,target){
 const l=mobileLessons.find(x=>x.id===a)
 if(!l||a!==arg)return
 const state=mobileState(l),i=Number(b)
 if(op==='mobile-photo'){
   const c=phoneCases.find(t=>t.id===l.ticket)
   if(!phonePhotos[l.ticket])return
   pop('Practice screenshot',`<figure class="mobPhoto"><img alt="${esc(c.title)} · TechQuest practice screen" src="${phonePhotos[l.ticket]}"><figcaption><strong>${esc(c.title)}</strong><p>${esc(c.clue)}</p>${goBtn('phones/'+c.id,'Open practice ticket '+I('arrow',16),'primary')}</figcaption></figure>`)
   modal.classList.add('wideView');return
 }
 if(op==='mobile-worksheet')return download('TechQuest-'+l.track+'-project.md',mobileWorksheet(l),'text/markdown')
 const focus=where=>{const el=$(where);el?.focus({preventScroll:true});el?.scrollIntoView?.({block:'nearest'})}
 if(op==='mobile-jump')return focus('#mobQuestion')
 if(op==='mobile-clue'&&l.clues[i]){
   state.step=i
   $('.mobEvidence').outerHTML=mobileEvidence(l)
   return focus('[data-act="mobile-clue '+a+' '+i+'"]')
 }
 if(op==='mobile-hint'){
   state.hint=!state.hint
   $('.mobDecision').outerHTML=mobileCheck(l)
   return focus('[data-act="mobile-hint '+a+'"]')
 }
 if(op==='mobile-answer'&&l.answers[i]){
   const xp=mobileAnswer(l,i)
   if(xp){render(true);toast('Lesson complete · +25 XP')}
   else $('.mobDecision').outerHTML=mobileCheck(l)
   focus('#mobResult')
 }
}


// A small map of the observations. Only the selected clue is expanded.
const mobileGlyphs={
 android:['home folder review','grid close check','note sliders ok','download layers review','home folder note','phone compass ok','calendar clock download','bolt clock ok','folder grid review','list clock review','download activity flag','map compass flag'],
 ios:['home compass sliders','note clock ok','activity sliders ok','layers grid folder','settings folder compass','list ok sliders','folder chart ok','note folder home','compass close review','clock home ok','download clock layers','phone calendar ok'],
 mdm:['phone folder note','grid phone chart','clock download review','note folder clock','home monitor check','grid sliders phone','settings sliders close','clock clock flag','flag sliders phone','target chart download','calendar clock search','layers phone flag']
}
function mobileClueArt(l,step){
 const glyphs=mobileGlyphs[l.track][l.num-1].split(' ')
 return `<svg class="phoneSketch mobClueArt" aria-hidden="true" viewBox="0 0 112 80">
  <circle cx="55" cy="40" r="37" fill="currentColor" opacity=".08"/>
  <path stroke="currentColor" d="M9 24h8m-4-4v8m79 28h10m-5-5v10M14 56h5m-2-3v6" opacity=".65" stroke-width="1.9"/>
  <path d="M28 47L56 26 84 47" stroke="currentColor" stroke-opacity=".7" stroke-dasharray="3 4" fill="none" stroke-width="2"/>
  ${glyphs.map((key,i)=>`<g transform="translate(${28+i*28},${i===1?26:47}) scale(${step===i?1:.61})">
    <circle r="20" stroke="currentColor" stroke-width="1.8" fill="${i===step?'currentColor':'#142137'}"/>
    <path transform="translate(-12,-12)" stroke="${step===i?'#142137':'currentColor'}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" fill="none" d="${icons[key]}"/>
   </g>`).join('')}
  </svg>`
}
// Use the same denominator for each bar. The status text explains any unknown group.
function mobileMeter(l,step){
 const series={
   android11:[[40,'Installed'],[38,'Submitted'],[2,'Failed']],
   mdm2:[[500,'Targeted for eventual release'],[10,'In the pilot'],[9,'Passed the work test']],
   mdm10:[[125,'Target devices'],[100,'Responded'],[98,'Installed']]
 }[l.id]
 if(!series)return ''
 const [count,label]=series[step],base=series[0][0]
 return `<div class="mobMeter"><small>${label} · ${count} / ${base} ${step&&l.id==='mdm2'?'in the full fleet':''}</small>${bar(count,base,'var(--tint)')}</div>`
}

