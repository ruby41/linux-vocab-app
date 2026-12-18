import { WordSeed } from '../models/vocab.model';
import { CAT1_MAN_PAGE_WORDS } from './words/cat1-man-page.data';
import { CAT2_EXAM_VERBS_WORDS } from './words/cat2-exam-verbs.data';
import { CAT3_STORAGE_LVM_WORDS } from './words/cat3-storage-lvm.data';
import { CAT4_USERS_PERMS_WORDS } from './words/cat4-users-perms.data';
import { CAT5_PROCESSES_SYSTEMD_WORDS } from './words/cat5-processes-systemd.data';
import { CAT6_NETWORK_FIREWALL_WORDS } from './words/cat6-network-firewall.data';
import { CAT7_SELINUX_CRYPTO_WORDS } from './words/cat7-selinux-crypto.data';
import { CAT8_TEXT_SHELL_WORDS } from './words/cat8-text-shell.data';
import { CAT9_PACKAGES_BOOT_WORDS } from './words/cat9-packages-boot.data';
import { CAT10_CONTAINERS_WORDS } from './words/cat10-containers.data';

export const INITIAL_WORD_SEEDS: WordSeed[] = [
  ...CAT1_MAN_PAGE_WORDS,
  ...CAT2_EXAM_VERBS_WORDS,
  ...CAT3_STORAGE_LVM_WORDS,
  ...CAT4_USERS_PERMS_WORDS,
  ...CAT5_PROCESSES_SYSTEMD_WORDS,
  ...CAT6_NETWORK_FIREWALL_WORDS,
  ...CAT7_SELINUX_CRYPTO_WORDS,
  ...CAT8_TEXT_SHELL_WORDS,
  ...CAT9_PACKAGES_BOOT_WORDS,
  ...CAT10_CONTAINERS_WORDS,
];
