# Changelog

## [1.17.0](https://github.com/StackOneHQ/hub/compare/hub-v1.16.1...hub-v1.17.0) (2026-12-30)


### Features

* **ENG-4906:** display account linking admin requirement callout in Connect Hub ([#271](https://github.com/StackOneHQ/hub/issues/271)) ([322b077](https://github.com/StackOneHQ/hub/commit/322b0775ead99982747a91be94ac0cfb6872379a))


### Bug Fixes

* **deps:** bump next to 16.5.2 in the nextjs sandbox ([#278](https://github.com/StackOneHQ/hub/issues/278)) ([2b61536](https://github.com/StackOneHQ/hub/commit/2b6153615d9e60df803afe44515af41e314c1c09))
* ignore answers that arrive after a connection was cancelled or left ([#280](https://github.com/StackOneHQ/hub/issues/280)) ([3b4fffd](https://github.com/StackOneHQ/hub/commit/3b4fffdd9034f3a2a32e8ccf886fec1e69413003))

## [1.16.1](https://github.com/StackOneHQ/hub/compare/hub-v1.16.0...hub-v1.16.1) (2026-12-14)


### Bug Fixes

* **deps:** bump next to 16.4.6 in the nextjs sandbox ([#272](https://github.com/StackOneHQ/hub/issues/272)) ([9d2d8e3](https://github.com/StackOneHQ/hub/commit/9d2d8e3803408a9ebf84a7e7f4a6b53f9e25d550))
* **deps:** bump vite to 6.4.6 in the sandboxes and 8.3.7 for vitest ([#270](https://github.com/StackOneHQ/hub/issues/270)) ([7178198](https://github.com/StackOneHQ/hub/commit/71781988a5e6e5961c60ba1bc532bb963f8b2804))
* **ENG-4464:** show a stored 0 or empty value on account edit instead of the connector default ([#274](https://github.com/StackOneHQ/hub/issues/274)) ([c5cb921](https://github.com/StackOneHQ/hub/commit/c5cb9213b2f291a7f9b8ba3d89cc92aa4c0b297f))

## [1.16.0](https://github.com/StackOneHQ/hub/compare/hub-v1.15.2...hub-v1.16.0) (2026-12-07)


### Features

* **ENG-4695:** show a notice and no Connect button on a sign-in-only auth method ([#269](https://github.com/StackOneHQ/hub/issues/269)) ([63e1bbf](https://github.com/StackOneHQ/hub/commit/63e1bbf3bc02255c23d72b5ae542e272ba8347f6))


### Bug Fixes

* **deps:** bump vue to 3.5.46 in the vue sandbox ([#267](https://github.com/StackOneHQ/hub/issues/267)) ([6665bc2](https://github.com/StackOneHQ/hub/commit/6665bc2411b50c6f7d89d52057bb7dedf1e95dae))

## [1.15.2](https://github.com/StackOneHQ/hub/compare/hub-v1.15.1...hub-v1.15.2) (2026-12-03)


### Bug Fixes

* **deps:** bump zod to 4.6.7 in the vite and nextjs sandboxes ([#264](https://github.com/StackOneHQ/hub/issues/264)) ([569629a](https://github.com/StackOneHQ/hub/commit/569629abb42157b0820d78b72138157a92c33a00))
* **ENG-4836:** keep the Hub connector list where it was on Back ([#265](https://github.com/StackOneHQ/hub/issues/265)) ([e00a315](https://github.com/StackOneHQ/hub/commit/e00a31590a7af0de6e62d2c9affc4e90ffb85aa7))

## [1.15.1](https://github.com/StackOneHQ/hub/compare/hub-v1.15.0...hub-v1.15.1) (2026-12-02)


### Bug Fixes

* **ENG-4462:** send cleared optional fields to the OAuth popup ([#258](https://github.com/StackOneHQ/hub/issues/258)) ([3d344ff](https://github.com/StackOneHQ/hub/commit/3d344ff3641bc079689366950f97f59a99f04ace))

## [1.15.0](https://github.com/StackOneHQ/hub/compare/hub-v1.14.2...hub-v1.15.0) (2026-11-25)


### Features

* **ENG-4358:** hub: option to hide the Connection guide link ([#253](https://github.com/StackOneHQ/hub/issues/253)) ([e20848a](https://github.com/StackOneHQ/hub/commit/e20848a2a1c4d692fb5a52440de369f4f5c0a948))

## [1.14.2](https://github.com/StackOneHQ/hub/compare/hub-v1.14.1...hub-v1.14.2) (2026-11-20)


### Bug Fixes

* **ENG-902:** send a cleared optional field as null on account edit ([#250](https://github.com/StackOneHQ/hub/issues/250)) ([ed8667d](https://github.com/StackOneHQ/hub/commit/ed8667d4ca52412d6b4da652ecf40fd9a4f5ef7f))

## [1.14.1](https://github.com/StackOneHQ/hub/compare/hub-v1.14.0...hub-v1.14.1) (2026-11-05)


### Bug Fixes

* **ENG-3925:** keep the hub header's profile picker inside the panel ([#245](https://github.com/StackOneHQ/hub/issues/245)) ([13cffe5](https://github.com/StackOneHQ/hub/commit/13cffe5c9a383bc6aaca3c95e1d960adf542f5c0))
* show a readable error with a retry when the hub fails to load ([#242](https://github.com/StackOneHQ/hub/issues/242)) ([acef93a](https://github.com/StackOneHQ/hub/commit/acef93a420c5a0be4f5ee8bec545c7530008e081))

## [1.14.0](https://github.com/StackOneHQ/hub/compare/hub-v1.13.2...hub-v1.14.0) (2026-10-26)


### Features

* **ENG-3439:** close control in the hub's header before a link succeeds ([#236](https://github.com/StackOneHQ/hub/issues/236)) ([a54bd8b](https://github.com/StackOneHQ/hub/commit/a54bd8b6962ef513088caff19d9612872ff0f68e))


### Bug Fixes

* hide hub footer actions until connector data has loaded ([#233](https://github.com/StackOneHQ/hub/issues/233)) ([6055cb0](https://github.com/StackOneHQ/hub/commit/6055cb08770415cdd7e7c4458bef73e8d076acd2))

## [1.13.2](https://github.com/StackOneHQ/hub/compare/hub-v1.13.1...hub-v1.13.2) (2026-10-19)


### Bug Fixes

* **ENG-2005:** render connector logos through malachite's Avatar no-logo placeholder ([#230](https://github.com/StackOneHQ/hub/issues/230)) ([dace4fd](https://github.com/StackOneHQ/hub/commit/dace4fda3c8e8a94d24076c775201767dcf09972))

## [1.13.1](https://github.com/StackOneHQ/hub/compare/hub-v1.13.0...hub-v1.13.1) (2026-10-15)


### Bug Fixes

* **ENG-3123:** readable connector profile menu ([#228](https://github.com/StackOneHQ/hub/issues/228)) ([451d9ee](https://github.com/StackOneHQ/hub/commit/451d9eee63b567a3d55a9a5c84a213bfc089de6a))

## [1.13.0](https://github.com/StackOneHQ/hub/compare/hub-v1.12.1...hub-v1.13.0) (2026-10-14)


### Features

* **ENG-3123:** let the end user switch connector profiles from the hub header ([#226](https://github.com/StackOneHQ/hub/issues/226)) ([7002e62](https://github.com/StackOneHQ/hub/commit/7002e62e5afb40a2ffeb9872593a15bf467fb928))

## [1.12.1](https://github.com/StackOneHQ/hub/compare/hub-v1.12.0...hub-v1.12.1) (2026-10-11)


### Bug Fixes

* bump @stackone/malachite to ^2.43.0 ([#222](https://github.com/StackOneHQ/hub/issues/222)) ([cbbc1f4](https://github.com/StackOneHQ/hub/commit/cbbc1f45c91d043e6aa509f8f159fe2d258468b7))

## [1.12.0](https://github.com/StackOneHQ/hub/compare/hub-v1.11.4...hub-v1.12.0) (2026-10-11)


### Features

* **ENG-823:** setup and config field validation ([#183](https://github.com/StackOneHQ/hub/issues/183)) ([4fedac9](https://github.com/StackOneHQ/hub/commit/4fedac9deaa5f940e66be40f0e10642183c70f6b))


### Bug Fixes

* **ENG-823:** record field-validation failures on leaving the field, not per keystroke ([#221](https://github.com/StackOneHQ/hub/issues/221)) ([7ce24eb](https://github.com/StackOneHQ/hub/commit/7ce24eb23427b23e7d3108756c9ac80311678b5c))

## [1.11.4](https://github.com/StackOneHQ/hub/compare/hub-v1.11.3...hub-v1.11.4) (2026-09-18)


### Bug Fixes

* **ENG-2728:** format connector categories the way the connectors page does ([#206](https://github.com/StackOneHQ/hub/issues/206)) ([4974712](https://github.com/StackOneHQ/hub/commit/4974712358c0596e8b51a659e6e287e0f12161e7))

## [1.11.3](https://github.com/StackOneHQ/hub/compare/hub-v1.11.2...hub-v1.11.3) (2026-09-09)


### Bug Fixes

* **ENG-2451:** render bottom notices on field-less auth screen ([#201](https://github.com/StackOneHQ/hub/issues/201)) ([1b1f168](https://github.com/StackOneHQ/hub/commit/1b1f168dd05fa25ee658de2bd95776930e021c61))

## [1.11.2](https://github.com/StackOneHQ/hub/compare/hub-v1.11.1...hub-v1.11.2) (2026-08-13)


### Bug Fixes

* bump @stackone/malachite to ^0.67.2 ([#197](https://github.com/StackOneHQ/hub/issues/197)) ([b693167](https://github.com/StackOneHQ/hub/commit/b6931679924bb2d82c15be064503a72e1e1b4b8e))

## [1.11.1](https://github.com/StackOneHQ/hub/compare/hub-v1.11.0...hub-v1.11.1) (2026-08-07)


### Bug Fixes

* **ENG-1541:** bump @stackone/malachite to ^0.67.1 ([#195](https://github.com/StackOneHQ/hub/issues/195)) ([f02158b](https://github.com/StackOneHQ/hub/commit/f02158ba7c2fe4641e4c1037333ec0810f8eeb21))

## [1.11.0](https://github.com/StackOneHQ/hub/compare/hub-v1.10.6...hub-v1.11.0) (2026-08-06)


### Features

* **ENG-1528:** send x-hub-version header on every request ([#193](https://github.com/StackOneHQ/hub/issues/193)) ([6c348ae](https://github.com/StackOneHQ/hub/commit/6c348aeeda32564d19f6f1eb6be7bb606958df98))

## [1.10.6](https://github.com/StackOneHQ/hub/compare/hub-v1.10.5...hub-v1.10.6) (2026-08-05)


### Bug Fixes

* **ENG-1529:** release the malachite 0.66.0 bundling and placeholder fixes ([#191](https://github.com/StackOneHQ/hub/issues/191)) ([d85cb55](https://github.com/StackOneHQ/hub/commit/d85cb55c9d8173109ff857dd0f31c056cfd89afa))

## [1.10.5](https://github.com/StackOneHQ/hub/compare/hub-v1.10.4...hub-v1.10.5) (2026-07-08)


### Bug Fixes

* **ENG-1143:** bump @stackone/malachite to 0.52.2 for the Dropdown selection fix ([#181](https://github.com/StackOneHQ/hub/issues/181)) ([9233618](https://github.com/StackOneHQ/hub/commit/9233618e1d1bf73e5a9f7f1488d1785cb798c5bd))

## [1.10.4](https://github.com/StackOneHQ/hub/compare/hub-v1.10.3...hub-v1.10.4) (2026-07-06)


### Bug Fixes

* **ENG-1104:** bump @stackone/malachite for the unified glass footer treatment ([#179](https://github.com/StackOneHQ/hub/issues/179)) ([b592e47](https://github.com/StackOneHQ/hub/commit/b592e47503a90089646b808b1f40d6ef2625a61b))

## [1.10.3](https://github.com/StackOneHQ/hub/compare/hub-v1.10.2...hub-v1.10.3) (2026-07-01)


### Bug Fixes

* **ENG-950:** don't cancel OAuth attempt on cross-origin popup false-close ([#177](https://github.com/StackOneHQ/hub/issues/177)) ([809e9d2](https://github.com/StackOneHQ/hub/commit/809e9d2f5e76e2134f97e316f5dd773cd41e37a6))

## [1.10.2](https://github.com/StackOneHQ/hub/compare/hub-v1.10.1...hub-v1.10.2) (2026-06-16)


### Bug Fixes

* **ENG-520:** drop @stackone/expressions to stop crypto leaking into the browser bundle ([#173](https://github.com/StackOneHQ/hub/issues/173)) ([ea9fc20](https://github.com/StackOneHQ/hub/commit/ea9fc206ff9449b9365ac2986250278b130d6ed6))

## [1.10.1](https://github.com/StackOneHQ/hub/compare/hub-v1.10.0...hub-v1.10.1) (2026-06-02)


### Bug Fixes

* **ENG-520:** stop crypto/fs/path leaking into the browser bundle ([#169](https://github.com/StackOneHQ/hub/issues/169)) ([0aee9f0](https://github.com/StackOneHQ/hub/commit/0aee9f0736117376f692a28440f31bda75936b82))

## [1.10.0](https://github.com/StackOneHQ/hub/compare/hub-v1.9.0...hub-v1.10.0) (2026-06-02)


### Features

* **ENG-520:** bump packages ([#166](https://github.com/StackOneHQ/hub/issues/166)) ([0ebeba1](https://github.com/StackOneHQ/hub/commit/0ebeba1d325d362e95869d8b716cf5e04add7141))

## [1.9.0](https://github.com/StackOneHQ/hub/compare/hub-v1.8.0...hub-v1.9.0) (2026-06-01)


### Features

* **ENG-520:** fix browser leak ([#163](https://github.com/StackOneHQ/hub/issues/163)) ([fd83390](https://github.com/StackOneHQ/hub/commit/fd83390b25ae4e1f124fa60f27e9fd7cf982c07b))

## [1.8.0](https://github.com/StackOneHQ/hub/compare/hub-v1.7.1...hub-v1.8.0) (2026-05-28)


### Features

* **ENG-433:** Render hub as webcomponent ([#160](https://github.com/StackOneHQ/hub/issues/160)) ([199e4f4](https://github.com/StackOneHQ/hub/commit/199e4f4fd3fd3a637a1dc4b29dde33f140427a20))

## [1.7.1](https://github.com/StackOneHQ/hub/compare/hub-v1.7.0...hub-v1.7.1) (2026-05-20)


### Bug Fixes

* update token ([#158](https://github.com/StackOneHQ/hub/issues/158)) ([9c1b933](https://github.com/StackOneHQ/hub/commit/9c1b933f5c2932f1c8d800f16d0fa0f6e47bcf72))

## [1.7.0](https://github.com/StackOneHQ/hub/compare/hub-v1.6.0...hub-v1.7.0) (2026-05-20)


### Features

* **ENG-295:** Support dynamic type alert in configFields ([#153](https://github.com/StackOneHQ/hub/issues/153)) ([6387813](https://github.com/StackOneHQ/hub/commit/6387813a12088eebb79236687b091730a1e2a9cb))

## [1.6.0](https://github.com/StackOneHQ/hub/compare/hub-v1.5.2...hub-v1.6.0) (2026-05-12)


### Features

* **ENG-294:** make polling the default OAuth completion mechanism ([#155](https://github.com/StackOneHQ/hub/issues/155)) ([9be098d](https://github.com/StackOneHQ/hub/commit/9be098d50512f45c2dfaf37d834ce3dc709bf994))

## [1.5.2](https://github.com/StackOneHQ/hub/compare/hub-v1.5.1...hub-v1.5.2) (2026-05-06)


### Bug Fixes

* **ENG-253:** disable connect button while connector is loading ([#151](https://github.com/StackOneHQ/hub/issues/151)) ([567420f](https://github.com/StackOneHQ/hub/commit/567420fb339cd0a0b595ea56556bd739fcff3917))

## [1.5.1](https://github.com/StackOneHQ/hub/compare/hub-v1.5.0...hub-v1.5.1) (2026-05-01)


### Bug Fixes

* **ENG-11821:** env file ([#148](https://github.com/StackOneHQ/hub/issues/148)) ([6d3649e](https://github.com/StackOneHQ/hub/commit/6d3649ef0052974fa751c9f65497f73378280cdc))
* **ENG-58:** improve error message + remove version from integration list ([#150](https://github.com/StackOneHQ/hub/issues/150)) ([a51aeb2](https://github.com/StackOneHQ/hub/commit/a51aeb2e57d907275c80462851688a848cdcb50f))

## [1.5.0](https://github.com/StackOneHQ/hub/compare/hub-v1.4.0...hub-v1.5.0) (2026-04-29)


### Features

* **ENG-11821:** add SSR support ([#146](https://github.com/StackOneHQ/hub/issues/146)) ([29411f9](https://github.com/StackOneHQ/hub/commit/29411f9e03a002b7c80259f58244e78444ed3092))

## [1.4.0](https://github.com/StackOneHQ/hub/compare/hub-v1.3.3...hub-v1.4.0) (2026-04-28)


### Features

* **ENG-12266:** support react 19 ([#142](https://github.com/StackOneHQ/hub/issues/142)) ([db9bebf](https://github.com/StackOneHQ/hub/commit/db9bebfc751fd7de312821a59a4c939bf19f7c91))

## [1.3.3](https://github.com/StackOneHQ/hub/compare/hub-v1.3.2...hub-v1.3.3) (2026-04-16)


### Bug Fixes

* **ENG-12551:** add x-hub-session-token header to connection attempt requests ([#139](https://github.com/StackOneHQ/hub/issues/139)) ([73ca0b8](https://github.com/StackOneHQ/hub/commit/73ca0b8177f8cc8de8b9b7c8efad16c3bfc9b3ed))
* **ENG-12551:** update connection attempts URL to /hub/ path ([#137](https://github.com/StackOneHQ/hub/issues/137)) ([059363d](https://github.com/StackOneHQ/hub/commit/059363daa493b64dda3b42a90d535547c9fc7947))

## [1.3.2](https://github.com/StackOneHQ/hub/compare/hub-v1.3.1...hub-v1.3.2) (2026-04-16)


### Bug Fixes

* **ENG-12551:** fix COOP detection race condition and empty response parsing ([#135](https://github.com/StackOneHQ/hub/issues/135)) ([7520687](https://github.com/StackOneHQ/hub/commit/7520687cf148271ef2dc4c6045a9bc62cebfce5f))

## [1.3.1](https://github.com/StackOneHQ/hub/compare/hub-v1.3.0...hub-v1.3.1) (2026-04-16)


### Bug Fixes

* **ENG-12551:** fix popup close not resetting state without COOP ([#133](https://github.com/StackOneHQ/hub/issues/133)) ([fdae063](https://github.com/StackOneHQ/hub/commit/fdae0637186b28d747d11495c10ccb5d8dd5a78d))

## [1.3.0](https://github.com/StackOneHQ/hub/compare/hub-v1.2.0...hub-v1.3.0) (2026-04-15)


### Features

* **ENG-12551:** add polling mechanism ([#131](https://github.com/StackOneHQ/hub/issues/131)) ([cdcc8df](https://github.com/StackOneHQ/hub/commit/cdcc8df2481cc5399245546a001d44b8b11cb6b8))

## [1.2.0](https://github.com/StackOneHQ/hub/compare/hub-v1.1.0...hub-v1.2.0) (2026-04-14)


### Features

* **ENG-12652:** suspense mre and debug log ([#129](https://github.com/StackOneHQ/hub/issues/129)) ([a25da7b](https://github.com/StackOneHQ/hub/commit/a25da7baad4f40d4a4954a8d7fa831fd0c8f8098))

## [1.1.0](https://github.com/StackOneHQ/hub/compare/hub-v1.0.2...hub-v1.1.0) (2026-04-09)


### Features

* **ENG-12476:** add webhooks_url and events_encoded_context to hub evaluation context ([#127](https://github.com/StackOneHQ/hub/issues/127)) ([0eab6f5](https://github.com/StackOneHQ/hub/commit/0eab6f5dc6910b5740d620a294698cbc5de8d028))

## [1.0.2](https://github.com/StackOneHQ/hub/compare/hub-v1.0.1...hub-v1.0.2) (2026-04-02)


### Bug Fixes

* **ENG-12550:** stateful query client ([#123](https://github.com/StackOneHQ/hub/issues/123)) ([32c13a5](https://github.com/StackOneHQ/hub/commit/32c13a5af728185930c5cf02efd1206953d80609))

## [1.0.1](https://github.com/StackOneHQ/hub/compare/hub-v1.0.0...hub-v1.0.1) (2026-03-18)


### Bug Fixes

* **ENG-12152:** render description and tooltips for falcon connectors ([#118](https://github.com/StackOneHQ/hub/issues/118)) ([6777742](https://github.com/StackOneHQ/hub/commit/6777742ebcc25b4d52c899421719b86b508dcdd6))

## [1.0.0](https://github.com/StackOneHQ/hub/compare/hub-v0.13.2...hub-v1.0.0) (2026-03-17)


### ⚠ BREAKING CHANGES

* add close label prop ([#116](https://github.com/StackOneHQ/hub/issues/116))

### Features

* add close label prop ([#116](https://github.com/StackOneHQ/hub/issues/116)) ([f6ceb7e](https://github.com/StackOneHQ/hub/commit/f6ceb7eac74b5fe49ac7f0fd355ca70c29e590b5))

## [0.13.2](https://github.com/StackOneHQ/hub/compare/hub-v0.13.1...hub-v0.13.2) (2026-03-17)


### Bug Fixes

* trigger publish with new token ([#114](https://github.com/StackOneHQ/hub/issues/114)) ([c951ef1](https://github.com/StackOneHQ/hub/commit/c951ef19c66d2b62608bacb07edad8f61981a7fa))

## [0.13.1](https://github.com/StackOneHQ/hub/compare/hub-v0.13.0...hub-v0.13.1) (2026-03-17)


### Bug Fixes

* trigger publish ([#112](https://github.com/StackOneHQ/hub/issues/112)) ([71cc354](https://github.com/StackOneHQ/hub/commit/71cc354ed3e6000e12f553af98dc052cb77c4695))

## [0.13.0](https://github.com/StackOneHQ/hub/compare/hub-v0.12.9...hub-v0.13.0) (2026-03-17)


### Features

* dont render close button if no close handler is passed ([#110](https://github.com/StackOneHQ/hub/issues/110)) ([b110f20](https://github.com/StackOneHQ/hub/commit/b110f204cbc9379b623b951a88fbef65711f3dfc))

## [0.12.9](https://github.com/StackOneHQ/hub/compare/hub-v0.12.8...hub-v0.12.9) (2026-02-24)


### Bug Fixes

* **ENG-12199:** extend allowed origins and set default mode ([#103](https://github.com/StackOneHQ/hub/issues/103)) ([418e133](https://github.com/StackOneHQ/hub/commit/418e133faf8476b962bcd36691d5cdedcf20051e))

## [0.12.8](https://github.com/StackOneHQ/hub/compare/hub-v0.12.7...hub-v0.12.8) (2026-01-14)


### Bug Fixes

* **ENG-11507:** Display required/optional indicators for dropdown ([#99](https://github.com/StackOneHQ/hub/issues/99)) ([93547a4](https://github.com/StackOneHQ/hub/commit/93547a415a106adc9756c4b201566fa2867ab5f0))

## [0.12.7](https://github.com/StackOneHQ/hub/compare/hub-v0.12.6...hub-v0.12.7) (2025-12-22)


### Bug Fixes

* **ENG-1:** Hub support link handling ([#94](https://github.com/StackOneHQ/hub/issues/94)) ([509e760](https://github.com/StackOneHQ/hub/commit/509e76029cd7c233480310ce7b6376337acf5138))

## [0.12.6](https://github.com/StackOneHQ/hub/compare/hub-v0.12.5...hub-v0.12.6) (2025-12-19)


### Bug Fixes

* give priority to received account id ([#91](https://github.com/StackOneHQ/hub/issues/91)) ([f79cae7](https://github.com/StackOneHQ/hub/commit/f79cae7c5570603a3a7968abcf27699974ba30d6))

## [0.12.5](https://github.com/StackOneHQ/hub/compare/hub-v0.12.4...hub-v0.12.5) (2025-12-18)


### Bug Fixes

* show more human friendly error message ([#88](https://github.com/StackOneHQ/hub/issues/88)) ([65f17ab](https://github.com/StackOneHQ/hub/commit/65f17abe973549c93dfcf796c2197e32ee253be8))

## [0.12.4](https://github.com/StackOneHQ/hub/compare/hub-v0.12.3...hub-v0.12.4) (2025-12-17)


### Bug Fixes

* **ENG-11669:** emit on success for oauth flows ([#86](https://github.com/StackOneHQ/hub/issues/86)) ([b62990b](https://github.com/StackOneHQ/hub/commit/b62990b05dcab50abcb8b8a1fe5ab52cc81d20d6))

## [0.12.3](https://github.com/StackOneHQ/hub/compare/hub-v0.12.2...hub-v0.12.3) (2025-12-17)


### Bug Fixes

* **ENG-11669:** load existing account from initial settings ([#84](https://github.com/StackOneHQ/hub/issues/84)) ([c223314](https://github.com/StackOneHQ/hub/commit/c223314557059127c7e3c9ca87715357585af44c))

## [0.12.2](https://github.com/StackOneHQ/hub/compare/hub-v0.12.1...hub-v0.12.2) (2025-12-16)


### Bug Fixes

* **ENG-11222:** last mile ([#82](https://github.com/StackOneHQ/hub/issues/82)) ([fed3e08](https://github.com/StackOneHQ/hub/commit/fed3e0879e08eb14f61e632a379038ff22442acd))

## [0.12.1](https://github.com/StackOneHQ/hub/compare/hub-v0.12.0...hub-v0.12.1) (2025-12-15)


### Bug Fixes

* **ENG-11586:** build ([#80](https://github.com/StackOneHQ/hub/issues/80)) ([beace00](https://github.com/StackOneHQ/hub/commit/beace00dae1ed6e9bfd133a2e0a12c39381c5e98))

## [0.12.0](https://github.com/StackOneHQ/hub/compare/hub-v0.11.2...hub-v0.12.0) (2025-12-15)


### Features

* **ENG-11586:** use new logos and prevent error on image not found ([#78](https://github.com/StackOneHQ/hub/issues/78)) ([763c148](https://github.com/StackOneHQ/hub/commit/763c148b34b4c6be39419236fc3f03ef1b5acf56))

## [0.11.2](https://github.com/StackOneHQ/hub/compare/hub-v0.11.1...hub-v0.11.2) (2025-12-08)


### Bug Fixes

* render form and prevent back if single integration config ([#75](https://github.com/StackOneHQ/hub/issues/75)) ([45cf100](https://github.com/StackOneHQ/hub/commit/45cf100138e0fbde307270a55276c1701c09684f))

## [0.11.1](https://github.com/StackOneHQ/hub/compare/hub-v0.11.0...hub-v0.11.1) (2025-12-05)


### Bug Fixes

* use connector name instead of config name ([#73](https://github.com/StackOneHQ/hub/issues/73)) ([9791a9f](https://github.com/StackOneHQ/hub/commit/9791a9fb2337b5d385f2096a92d5794a2014bcae))

## [0.11.0](https://github.com/StackOneHQ/hub/compare/hub-v0.10.2...hub-v0.11.0) (2025-12-05)


### Features

* **ENG-11298:** Pinning GitHub actions ([#68](https://github.com/StackOneHQ/hub/issues/68)) ([49ef741](https://github.com/StackOneHQ/hub/commit/49ef741e2380022c38eafad51dd20262a85f7626))


### Bug Fixes

* **ENG-11515:** hide hidden fields on edit ([#71](https://github.com/StackOneHQ/hub/issues/71)) ([41c4761](https://github.com/StackOneHQ/hub/commit/41c4761717e9a3238077a9426b004ef22ba6e41a))

## [0.10.2](https://github.com/StackOneHQ/hub/compare/hub-v0.10.1...hub-v0.10.2) (2025-12-04)


### Bug Fixes

* **ENG-11592:** show errors even when no form fields present ([#69](https://github.com/StackOneHQ/hub/issues/69)) ([76cee1c](https://github.com/StackOneHQ/hub/commit/76cee1cc37500c52343d219444fea259e1cdc8ff))

## [0.10.1](https://github.com/StackOneHQ/hub/compare/hub-v0.10.0...hub-v0.10.1) (2025-12-02)


### Bug Fixes

* **ENG-11565:** Add New category to Hub ([#66](https://github.com/StackOneHQ/hub/issues/66)) ([0ad437a](https://github.com/StackOneHQ/hub/commit/0ad437aac479f00773f8910f7761029a5f2ef786))

## [0.10.0](https://github.com/StackOneHQ/hub/compare/hub-v0.9.1...hub-v0.10.0) (2025-11-27)


### Features

* **ENG-11506:** initiate OAuth flow with integration id ([#64](https://github.com/StackOneHQ/hub/issues/64)) ([2a817ff](https://github.com/StackOneHQ/hub/commit/2a817ff164f680aa61d449bc0bdb9de529394779))

## [0.9.1](https://github.com/StackOneHQ/hub/compare/hub-v0.9.0...hub-v0.9.1) (2025-11-25)


### Bug Fixes

* **ENG-11479:** missing provider version on account edit ([#62](https://github.com/StackOneHQ/hub/issues/62)) ([3b489eb](https://github.com/StackOneHQ/hub/commit/3b489eb56cd568a65b8a8b1a6942162c0343c2a4))

## [0.9.0](https://github.com/StackOneHQ/hub/compare/hub-v0.8.0...hub-v0.9.0) (2025-11-25)


### Features

* **ENG-11506:** send integration id on save ([#60](https://github.com/StackOneHQ/hub/issues/60)) ([e0a5398](https://github.com/StackOneHQ/hub/commit/e0a5398dfd29b25feaaa5281e597a25eb508050b))

## [0.8.0](https://github.com/StackOneHQ/hub/compare/hub-v0.7.4...hub-v0.8.0) (2025-11-25)


### Features

* **ENG-11390:** update styles ([#58](https://github.com/StackOneHQ/hub/issues/58)) ([e8bed7b](https://github.com/StackOneHQ/hub/commit/e8bed7bdce9d01ce4109ad6b4550b13184622d9f))

## [0.7.4](https://github.com/StackOneHQ/hub/compare/hub-v0.7.3...hub-v0.7.4) (2025-11-24)


### Bug Fixes

* **ENG-11463:** remove back button on loading or connected ([#55](https://github.com/StackOneHQ/hub/issues/55)) ([75e7961](https://github.com/StackOneHQ/hub/commit/75e7961bbf5ddefab54b7dde81403d2ecbd76d6e))
* **ENG-11471:** remove divider for single category ([#53](https://github.com/StackOneHQ/hub/issues/53)) ([b3e1186](https://github.com/StackOneHQ/hub/commit/b3e11861d0fdc6564037d49cbfc029994c51b0ad))

## [0.7.3](https://github.com/StackOneHQ/hub/compare/hub-v0.7.2...hub-v0.7.3) (2025-11-24)


### Bug Fixes

* **ENG-11467:** Add secret field editing with placeholder view ([#51](https://github.com/StackOneHQ/hub/issues/51)) ([935bce0](https://github.com/StackOneHQ/hub/commit/935bce06f9c05e5978b375942723489fc3ad4313))

## [0.7.2](https://github.com/StackOneHQ/hub/compare/hub-v0.7.1...hub-v0.7.2) (2025-11-21)


### Bug Fixes

* **ENG-11488:** handle grantType for falcon connectors ([#49](https://github.com/StackOneHQ/hub/issues/49)) ([61c0297](https://github.com/StackOneHQ/hub/commit/61c02979d6df23b3f94db85325537ac5ff25e6f6))

## [0.7.1](https://github.com/StackOneHQ/hub/compare/hub-v0.7.0...hub-v0.7.1) (2025-11-20)


### Bug Fixes

* **ENG-11479:** Missing Provider Version Revert ([#47](https://github.com/StackOneHQ/hub/issues/47)) ([5a7ad68](https://github.com/StackOneHQ/hub/commit/5a7ad68d8b57716cffbb66f7e37387bfb5fd5ea1))

## [0.7.0](https://github.com/StackOneHQ/hub/compare/hub-v0.6.6...hub-v0.7.0) (2025-11-20)


### Features

* **ENG-1364:** Missing Provider Version ([#43](https://github.com/StackOneHQ/hub/issues/43)) ([d890cce](https://github.com/StackOneHQ/hub/commit/d890cce164e4440458a8e1feb3f278a18593dfe4))


### Bug Fixes

* **ENG-11479:** Missing Provider Version ([#44](https://github.com/StackOneHQ/hub/issues/44)) ([2d4b66d](https://github.com/StackOneHQ/hub/commit/2d4b66deaebe9f835906a7a38b56ea84b5f5496d))
* **ENG-1364:** Missing Provider Version ([#42](https://github.com/StackOneHQ/hub/issues/42)) ([501c65d](https://github.com/StackOneHQ/hub/commit/501c65d598b0fff5360f8b3d59ba3b94ade70e78))

## [0.6.6](https://github.com/StackOneHQ/hub/compare/hub-v0.6.5...hub-v0.6.6) (2025-11-19)


### Bug Fixes

* **ENG-11444:** Replaced copy action to use the one from Input ([#40](https://github.com/StackOneHQ/hub/issues/40)) ([3bf2281](https://github.com/StackOneHQ/hub/commit/3bf2281832b9f6e83c5bbe7b966af2850c665e4d))

## [0.6.5](https://github.com/StackOneHQ/hub/compare/hub-v0.6.4...hub-v0.6.5) (2025-11-18)


### Bug Fixes

* **ENG-11444:** Add copy button and success alert for external trigger token ([#38](https://github.com/StackOneHQ/hub/issues/38)) ([accf6e5](https://github.com/StackOneHQ/hub/commit/accf6e53724ef388717e00c206a359dc0697c583))

## [0.6.4](https://github.com/StackOneHQ/hub/compare/hub-v0.6.3...hub-v0.6.4) (2025-11-14)


### Bug Fixes

* load correct auth config ([#36](https://github.com/StackOneHQ/hub/issues/36)) ([9ac96b9](https://github.com/StackOneHQ/hub/commit/9ac96b9823756723e24cbc496c922dee17b88ba6))

## [0.6.3](https://github.com/StackOneHQ/hub/compare/hub-v0.6.2...hub-v0.6.3) (2025-11-12)


### Bug Fixes

* **ENG-11302:** Fix provider response in hub ([#34](https://github.com/StackOneHQ/hub/issues/34)) ([e3e6813](https://github.com/StackOneHQ/hub/commit/e3e68135ab1942bc8e831e34d77f736624db4cfa))

## [0.6.2](https://github.com/StackOneHQ/hub/compare/hub-v0.6.1...hub-v0.6.2) (2025-11-12)


### Bug Fixes

* **ENG-10975:** send provider as parameter ([#32](https://github.com/StackOneHQ/hub/issues/32)) ([fbbdecb](https://github.com/StackOneHQ/hub/commit/fbbdecb63a5ba69711b9312ecbf74895ee96a173))

## [0.6.1](https://github.com/StackOneHQ/hub/compare/hub-v0.6.0...hub-v0.6.1) (2025-11-10)


### Bug Fixes

* **ENG-10961:** tooltip and password field improvements ([#30](https://github.com/StackOneHQ/hub/issues/30)) ([93c5576](https://github.com/StackOneHQ/hub/commit/93c55767aa6c9496b39a2009686c0c8f894a6a48))

## [0.6.0](https://github.com/StackOneHQ/hub/compare/hub-v0.5.2...hub-v0.6.0) (2025-11-10)


### Features

* **ENG-10975:** add state for when no fields ([#28](https://github.com/StackOneHQ/hub/issues/28)) ([968384d](https://github.com/StackOneHQ/hub/commit/968384df13ae68b87bff603bd3f26c79c115b3a7))

## [0.5.2](https://github.com/StackOneHQ/hub/compare/hub-v0.5.1...hub-v0.5.2) (2025-11-06)


### Bug Fixes

* **ENG-10961:** fix styling issues ([#25](https://github.com/StackOneHQ/hub/issues/25)) ([938eafe](https://github.com/StackOneHQ/hub/commit/938eafefc819b5da02c17de56e29883fe36c4f39))

## [0.5.1](https://github.com/StackOneHQ/hub/compare/hub-v0.5.0...hub-v0.5.1) (2025-11-05)


### Bug Fixes

* **ENG-10975:** pre-fill existing values ([#23](https://github.com/StackOneHQ/hub/issues/23)) ([95d6233](https://github.com/StackOneHQ/hub/commit/95d62333fb6d9bfc729cc1aa99f28a173f487b33))

## [0.5.0](https://github.com/StackOneHQ/hub/compare/hub-v0.4.2...hub-v0.5.0) (2025-11-05)


### Features

* **ENG-10896:** implement oauth improvements ([#18](https://github.com/StackOneHQ/hub/issues/18)) ([3349af2](https://github.com/StackOneHQ/hub/commit/3349af2c48ec4fd6bc558bd90520dcfe0c04583f))


### Bug Fixes

* **ENG-10925:** field validation and empty field omission ([#22](https://github.com/StackOneHQ/hub/issues/22)) ([25224b2](https://github.com/StackOneHQ/hub/commit/25224b24618f72f3cba1a173d4a56bd42a4202e4))

## [0.4.2](https://github.com/StackOneHQ/hub/compare/hub-v0.4.1...hub-v0.4.2) (2025-09-02)


### Bug Fixes

* add mouse pointer to buttons ([#16](https://github.com/StackOneHQ/hub/issues/16)) ([e0f16c5](https://github.com/StackOneHQ/hub/commit/e0f16c58034bfcb523f6425148321666d074123d))

## [0.4.1](https://github.com/StackOneHQ/hub/compare/hub-v0.4.0...hub-v0.4.1) (2025-09-01)


### Bug Fixes

* linting ([c2e8983](https://github.com/StackOneHQ/hub/commit/c2e8983cee6663c31a3225ec32b5da8d025695b6))
* wrap fields in form ([c3114a8](https://github.com/StackOneHQ/hub/commit/c3114a8661c9d43a71b3705e11dc60bd21b35217))
* wrap fields in form ([ff5f8a9](https://github.com/StackOneHQ/hub/commit/ff5f8a92bbffb6c99f8c3f9b267099364caf961f))

## [0.4.0](https://github.com/StackOneHQ/hub/compare/hub-v0.3.0...hub-v0.4.0) (2025-08-28)


### Features

* add falcon connector support ([0060543](https://github.com/StackOneHQ/hub/commit/0060543a9cd32477c4281d8420b811bd484f9b93))
* **ENG-10766:** add falcon connector support ([3ed2a7d](https://github.com/StackOneHQ/hub/commit/3ed2a7d9787f5f625fdfc6f83a3988fb5b197e87))


### Bug Fixes

* **ENG-10904:** export proper component ([5b2803c](https://github.com/StackOneHQ/hub/commit/5b2803ca9f1e7f261bafa748ba10aba12065045c))
* export proper component ([33d8288](https://github.com/StackOneHQ/hub/commit/33d82887d3b8201df7b1ff3a8f8123abd248d4a1))

## [0.3.0](https://github.com/StackOneHQ/hub/compare/hub-v0.2.1...hub-v0.3.0) (2025-08-19)


### Features

* add category filter ([e3f59ab](https://github.com/StackOneHQ/hub/commit/e3f59ab962d2dd5814c91d0e86c7c555090ee497))
* add functioning integration searchbar ([acb17a4](https://github.com/StackOneHQ/hub/commit/acb17a466064bdc077720181bb337f475a5b5d37))
* **ENG-10767:** filter integrations ([05d0dc6](https://github.com/StackOneHQ/hub/commit/05d0dc6fc0a4f59f32278c419e4aa58e462e1688))

## [0.2.1](https://github.com/StackOneHQ/hub/compare/hub-v0.2.0...hub-v0.2.1) (2025-08-13)


### Bug Fixes

* oauth flow button state ([91b21e0](https://github.com/StackOneHQ/hub/commit/91b21e0f791339fe5285313e50324d61f2fbccc5))

## [0.2.0](https://github.com/StackOneHQ/hub/compare/hub-v0.1.0...hub-v0.2.0) (2025-08-08)


### Features

* add external trigger token rendering ([f1c0ea2](https://github.com/StackOneHQ/hub/commit/f1c0ea22496b4b0bd92a33d69e4af5492b96089c))
* expression and conditional rendering ([1762d3a](https://github.com/StackOneHQ/hub/commit/1762d3aad03fccc55a606bb5e154b85e8289f000))
* feature flag context and hook ([a9d00a9](https://github.com/StackOneHQ/hub/commit/a9d00a9e81f3276c82f5e98c26e0b5648a4ad0cd))
* render dropdowns and textareas with malachite ([9e59a0d](https://github.com/StackOneHQ/hub/commit/9e59a0d864af6c06cc7b653ff393291877895812))


### Bug Fixes

* add border to dropdown ([2fb57e1](https://github.com/StackOneHQ/hub/commit/2fb57e139be16e646d3404bd5e13fd010cae8e67))
* add theme support again ([76a092b](https://github.com/StackOneHQ/hub/commit/76a092b3625ac850af9b3256569337cacd92da52))
* build ([1eb7894](https://github.com/StackOneHQ/hub/commit/1eb78945d7274349cb4572bac79ecd3e0929a57a))
* handle window close event ([617d999](https://github.com/StackOneHQ/hub/commit/617d9992c03496dab0b5e7bdba149b0f78314aee))
* input loop and card style ([a91e72a](https://github.com/StackOneHQ/hub/commit/a91e72a253a0da529712867e27192a397ed89ddf))
* key uniqueness ([c3d01c5](https://github.com/StackOneHQ/hub/commit/c3d01c513fd6d4b0e8526c6741b2ae2272ef2f0a))

## [0.1.0](https://github.com/StackOneHQ/hub/compare/hub-v0.0.1...hub-v0.1.0) (2025-07-11)


### Features

* account editing flow ([0cf3a54](https://github.com/StackOneHQ/hub/commit/0cf3a545d5b85d5422f02e4a0b990239979066c4))
* add error boundary ([2f5e457](https://github.com/StackOneHQ/hub/commit/2f5e457743674307bf201606c136109c3bba6ff8))
* add events ([0ac44e3](https://github.com/StackOneHQ/hub/commit/0ac44e39bc1a30c3897838ee4fa82a62fe1ed5d8))
* add hub modes ([d74c6f7](https://github.com/StackOneHQ/hub/commit/d74c6f78ac597842034e52022ae958331bc15a28))
* add suppor for new props in webcomponent ([cd718d8](https://github.com/StackOneHQ/hub/commit/cd718d8392feb47180d38846f426f87e16240e69))
* back to antd ([6921d6d](https://github.com/StackOneHQ/hub/commit/6921d6dacec9f692e4145e061f7b5a51dabefe89))
* error handling and better rendering ([2aec2a3](https://github.com/StackOneHQ/hub/commit/2aec2a3e75b53ac0b814eee63eac73c2169befba))
* fetch integration list ([50d3226](https://github.com/StackOneHQ/hub/commit/50d3226435e84f8e000decaed52ce3fdb728e481))
* handle expired tokens ([2dc60c8](https://github.com/StackOneHQ/hub/commit/2dc60c857b9612f886193a5efb748ab2b2cc56ed))
* initialise repo with react and webcomponent build ([1e719ae](https://github.com/StackOneHQ/hub/commit/1e719aef846582699d01a06e01c5a3c2e4e8ed91))
* loading states ([21e1ad5](https://github.com/StackOneHQ/hub/commit/21e1ad5e0f8f91ff75e90a9a01e385ddb3cf854a))
* more design updates ([0293dfe](https://github.com/StackOneHQ/hub/commit/0293dfe92a8decfbe263c87aa274b811b7c5710b))
* react query and better components ([ce2d084](https://github.com/StackOneHQ/hub/commit/ce2d08477d02c92da1fb4f5d2fa05bdbe286371b))
* rudimentary account linking ([56a27a4](https://github.com/StackOneHQ/hub/commit/56a27a440992751a584de2c7fb3a4c7adf946190))
* use malachite components locally ([b362c65](https://github.com/StackOneHQ/hub/commit/b362c657aed377cf4b5913e3ebe3794cea8498eb))


### Bug Fixes

* hub form ([d4c9898](https://github.com/StackOneHQ/hub/commit/d4c989810ce25ea79368f22f0cfd5df8140abec2))
* lint ([110eb98](https://github.com/StackOneHQ/hub/commit/110eb98e5ab6442b6c1000a2f72c07a84b3e1512))
* release please ([e11cd2c](https://github.com/StackOneHQ/hub/commit/e11cd2c8f1f5ba1c2bcbbc661b9a3f3fd0866e10))
* release please and package dependency ([d2a57bc](https://github.com/StackOneHQ/hub/commit/d2a57bcc7db27c7b4348db253d816141ccc99d03))
