# dsh-site-log-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md) | [Español](README-es.md) | [Português](README-pt.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · ऑफ़लाइन केवल-पठन स्थानीय प्लगइन
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **7,281** (2026-10-07 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-site-log-check); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## अवलोकन

`dsh-site-log-check` निर्माण पर्यवेक्षण इंजीनियरों और मुख्य पर्यवेक्षक प्रतिनिधियों के लिए दैनिक पर्यवेक्षण लॉग और साइड-स्टेशन (साक्षी) रिकॉर्ड का ऑडिट करने वाला DeepSeek Harness प्लगइन है। यह JSON या YAML निर्यात पढ़ता है, 14 संस्करणित नियम (`SL-001` से `SL-014`) लागू करता है और सटीक तिथियों, फ़ील्ड व खंड संदर्भों के साथ Markdown, संरचित JSON तथा Excel (`workbookBase64`) विसंगति रिपोर्ट लौटाता है।

![dsh-site-log-check tool result card](docs/assets/dsh-site-log-check-tool-card-2026-12-13.png)

> **मानक-पदानुक्रम और सीमा सूचना**: इस नियमसेट में **कोई `error`-स्तरीय नियम नहीं है**—सभी 14 नियम `warn` या `info` तक सीमित हैं। GB/T 50319-2013 एक **अनुशंसित** राष्ट्रीय मानक है। दैनिक तिथि निरंतरता (`SL-002`) प्रांतीय मानक DBJT 13-144-2019 से और दोहरे हस्ताक्षर (`SL-011`) दस्तावेज़ सं. 189 [2002] अनुच्छेद 7 से आते हैं। पर्यवेक्षण लॉग राज्य परिषद आदेश सं. 279 अनुच्छेद 38 के तहत वैधानिक दायित्व बने रहते हैं।

## त्वरित शुरुआत

1. प्लगइन इंस्टॉल करें:

   ```sh
   dsh plugin --profile <name> add dsh-site-log-check
   ```

2. इसे अपनी प्रोफ़ाइल में सक्षम करें (डिफ़ॉल्ट रूप से `rules/site-log-check.yaml`):

   ```yaml
   - insert:
       - id: dsh-site-log-check
         name: dsh-site-log-check
   ```

3. इंस्टॉलेशन सत्यापित करें और बंडल नमूना चलाएं:

   ```sh
   dsh --profile <name> --dump-config | grep 'dsh-site-log-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs
   ```

   नमूना (`samples/quickstart/input/SL-001-unsafe.yaml`) चलाने पर `site_log_check: 5 issue(s) — error 0, warn 1, info 4` और `skipped: 12` मिलता है।

![dsh-site-log-check quickstart output](docs/assets/quickstart.png)

अनइंस्टॉल करने के लिए: `dsh plugin --profile <name> remove dsh-site-log-check`।

## मुख्य क्षमताएं

- **दैनिक लॉग निरंतरता और फ़ील्ड जांच**: एक ही दिन के डुप्लीकेट या विंडो से बाहर के लॉग (`SL-001`), गायब कैलेंडर दिन (`SL-002`), और मौसम, प्रगति, पर्यवेक्षण कार्य, समस्या/समाधान या रिकॉर्डर की कमी (`SL-003`–`SL-007`)।
- **साइड-स्टेशन साक्षी क्रॉस-जांच**: घोषित मुख्य-कार्य सूची (`SL-008`), प्रारंभ/समाप्ति समय और क्रम (`SL-009`), समस्या नोट्स (`SL-010`), दोहरे हस्ताक्षर (`SL-011`), मुख्य-कार्य कवरेज (`SL-012`), तिथि संरेखण (`SL-013`) और साइट/प्रक्रिया/ठेकेदार मेटाडेटा (`SL-014`)।
- **तीन आउटपुट प्रारूप**: हर रन `markdown`, `reportJson` और `workbookBase64` (तीन-शीट `.xlsx` कार्यपुस्तिका) लौटाता है।
- **शाब्दिक उद्धरण प्रवर्तन**: सभी 14 नियम `rules/site-log-check.yaml` में उद्धरण और गंभीरता-सीमा जांच के साथ हैं।
- **स्पष्ट स्किप रिपोर्टिंग**: अनुपयोगी या अक्षम नियम स्पष्ट कारणों के साथ `skipped` में सूचीबद्ध होते हैं।

## यह कैसे काम करता है

![dsh-site-log-check flow diagram](docs/assets/dsh-site-log-check-flow-v5-light.svg)

`site_log_check` मेमोरी में JSON या YAML निर्यात को `logs[]`, `keyWorks[]` और `onsite[]` में पार्स करता है, `src/check.ts` को `rules/site-log-check.yaml` के विरुद्ध चलाता है और स्रोत फ़ाइल बदले बिना Markdown, JSON व Excel आउटपुट तैयार करता है।

## कमांड, टूल और UI

यह प्लगइन 1 केवल-पठन टूल पंजीकृत करता है और कोई स्लैश कमांड, CLI उपकमांड या वेब रूट नहीं जोड़ता:

| टूल | पैरामीटर | विवरण |
|---|---|---|
| `site_log_check` | `file` / `material` (एक अनिवार्य), `rulesFile` (वैकल्पिक), `only` (वैकल्पिक) | पर्यवेक्षण लॉग निरंतरता और साक्षी कवरेज का ऑडिट कर Markdown, JSON व xlsx लौटाता है |

## कॉन्फ़िगरेशन

`cordis.yml` में 5 वैकल्पिक कुंजियों (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) के साथ सीधे काम करता है:

```yaml
- insert:
    - id: dsh-site-log-check
      name: dsh-site-log-check
      config:
        onlyRules: [SL-001, SL-002]
        skipNotes: Using 2026 internal supervision guidelines
```

सभी कॉन्फ़िगरेशन कुंजियों, नियम पैरामीटरों और सभी 14 नियमों के लिए [docs/configuration.md](docs/configuration.md) देखें।

## सुरक्षा सीमाएं, अनुमतियां और ज्ञात सीमाएं

- **ऑफ़लाइन और केवल-पठन**: `network: false`, `writes: []`, `external: []` घोषित करता है; कोई नेटवर्क कॉल या डिस्क लेखन नहीं (`workbookBase64` मेमोरी में लौटता है)।
- **केवल शाब्दिक जांच**: पिछली तारीख़ की प्रविष्टियों की वैधता, गायब दिनों के कारण या हस्ताक्षरों की प्रामाणिकता का निर्णय नहीं करता।
- **भवन-निर्माण डिफ़ॉल्ट सूची**: `SL-012` दस्तावेज़ सं. 189 [2002] अनुच्छेद 2 के अनुसार भवन-निर्माण मुख्य कार्यों का उपयोग करता है; नगर या सिविल कार्यों के लिए `rulesFile` से `keyWorks` बदलें।
- **वॉल-क्लॉक तिथि अंकगणित**: बिना टाइमज़ोन रूपांतरण के सीधे इनपुट तिथि स्ट्रिंग पर काम करता है।

## संगतता

| मद | आवश्यकता |
|---|---|
| DeepSeek Harness | `>=0.4.0-alpha.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25` |
| पैकेज मैनेजर | `pnpm@11.7.0` |
| रनटाइम | क्रॉस-प्लेटफ़ॉर्म शुद्ध ESM; `native` और `ptc` मोड का समर्थन |

## एक्सटेंशन और उन्नत उपयोग

- **स्थानीय मानकों या अन्य विषयों के लिए अनुकूलित करें**: `rules/site-log-check.yaml` कॉपी करें, `SL-012` `keyWorks` या `SL-002` `minCoverageRatio` / `ignoreWeekends` बदलें और `rulesFile` में पथ पास करें।
- **बैच ऑडिटिंग**: एकाधिक प्रोजेक्ट जांचते समय टूल स्कीमा ओवरहेड बचाने के लिए `ptc` मोड का उपयोग करें।

## अक्सर पूछे जाने वाले प्रश्न

**कुछ दिन गायब होने पर भी `SL-002` ने कोई निष्कर्ष क्यों नहीं दिया?**  
जब दैनिक कवरेज `minCoverageRatio` (डिफ़ॉल्ट `0.9`) के बराबर या अधिक हो, तो `SL-002` गायब तिथियों की सूची के साथ `skipped` में दर्ज होता है।

**समस्या कॉलम में "कोई समस्या नहीं" लिखने पर क्या `SL-006` ट्रिगर होता है?**  
नहीं। `SL-006` केवल यह जांचता है कि फ़ील्ड खाली न हो।

**यह `dsh-archive-check` या `dsh-hazplan-check` से कैसे भिन्न है?**  
`dsh-site-log-check` दैनिक पर्यवेक्षण लॉग और साक्षी कवरेज की जांच करता है; `dsh-archive-check` प्रोजेक्ट संग्रह और `dsh-hazplan-check` खतरनाक कार्य योजनाओं का ऑडिट करता है।

## पारिस्थितिकी तंत्र और अंतर-संचालन

`dsh-site-log-check` केवल `tools` इंजेक्ट करता है, एकल टूल (`site_log_check`) पंजीकृत करता है और कोई सेवा कुंजी, UI स्लॉट या इवेंट लिसनर नहीं जोड़ता। संपूर्ण PerryLink प्लगइन कैटलॉग के लिए [docs/family.md](docs/family.md) देखें।

## विकास और लाइसेंस

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

[Apache License 2.0](LICENSE) के तहत लाइसेंस प्राप्त।

<!-- automd:footer -->
