import * as migration_20260616_053500_add_client_details_active from './20260616_053500_add_client_details_active';
import * as migration_20260707_000000_add_module_likes from './20260707_000000_add_module_likes';
import * as migration_20260708_000000_add_module_like_events from './20260708_000000_add_module_like_events';
import * as migration_20260708_190000_add_project_hide from './20260708_190000_add_project_hide';
import * as migration_20260708_223000_add_module_like_event_amount from './20260708_223000_add_module_like_event_amount';
import * as migration_20260708_225000_backfill_module_like_event_amount from './20260708_225000_backfill_module_like_event_amount';
import * as migration_20260710_000000_add_browser_module from './20260710_000000_add_browser_module';
import * as migration_20260714_000000_index_conversations_updated_at from './20260714_000000_index_conversations_updated_at';
import * as migration_20260717_124017_add_photos_collection from './20260717_124017_add_photos_collection';
import * as migration_20260718_194126_add_page_meta_image from './20260718_194126_add_page_meta_image';
import * as migration_20260728_000000_add_client_tags from './20260728_000000_add_client_tags';
import * as migration_20260811_000000_secure_chat_ai from './20260811_000000_secure_chat_ai';
import * as migration_20260819_000000_add_timeline_global from './20260819_000000_add_timeline_global';
import * as migration_20260819_010000_timeline_rich_text from './20260819_010000_timeline_rich_text';
import * as migration_20260904_000000_add_approach_item_titles from './20260904_000000_add_approach_item_titles';
import * as migration_20260905_121312 from './20260905_121312';
import * as migration_20260905_145858_add_notes_collection from './20260905_145858_add_notes_collection';
import * as migration_20260906_034551_add_note_subscribers_and_newsletter from './20260906_034551_add_note_subscribers_and_newsletter';
import * as migration_20260906_120000_add_note_highlights from './20260906_120000_add_note_highlights';
import * as migration_20260906_160000_add_note_views from './20260906_160000_add_note_views';
import * as migration_20260906_180000_add_highlight_locations from './20260906_180000_add_highlight_locations';
import * as migration_20260907_120000_add_highlight_moderation from './20260907_120000_add_highlight_moderation';
import * as migration_20260907_200000_add_hero_slide_pills from './20260907_200000_add_hero_slide_pills';
import * as migration_20260918_020000_schedule_notes from './20260918_020000_schedule_notes';
import * as migration_20260922_223000_queue_engagement_notifications from './20260922_223000_queue_engagement_notifications';
import * as migration_20261002_120000_queue_note_newsletters from './20261002_120000_queue_note_newsletters';
import * as migration_20261025_163021 from './20261025_163021';
import * as migration_20261025_213255_add_note_view_like_totals from './20261025_213255_add_note_view_like_totals';
import * as migration_20261026_120000_add_kale_module from './20261026_120000_add_kale_module';
import * as migration_20261026_150000_add_iphone15_status_bar from './20261026_150000_add_iphone15_status_bar';
import * as migration_20261026_220000_add_project_tags from './20261026_220000_add_project_tags';
import * as migration_20261130_180000_add_working_together_global from './20261130_180000_add_working_together_global';
import * as migration_20261215_120000_add_valdivia_works_global from './20261215_120000_add_valdivia_works_global';
import * as migration_20261215_200000_split_valdivia_works_global from './20261215_200000_split_valdivia_works_global';
import * as migration_20261215_205000_personal_page_fields from './20261215_205000_personal_page_fields';
import * as migration_20261215_210000_about_entry_locations from './20261215_210000_about_entry_locations';
import * as migration_20261215_220000_simplify_personal_home from './20261215_220000_simplify_personal_home';
import * as migration_20261215_230000_personal_intro_and_about from './20261215_230000_personal_intro_and_about';
import * as migration_20261215_235000_home_talks from './20261215_235000_home_talks';
import * as migration_20261215_240000_shorten_personal_intro from './20261215_240000_shorten_personal_intro';
import * as migration_20261216_000000_shorten_copy from './20261216_000000_shorten_copy';
import * as migration_20261216_010000_studio_home_copy_and_order from './20261216_010000_studio_home_copy_and_order';
import * as migration_20261216_020000_working_together_copy from './20261216_020000_working_together_copy';
import * as migration_20261216_030000_studio_approach_third_person from './20261216_030000_studio_approach_third_person';
import * as migration_20261216_040000_restore_talks_and_interviews from './20261216_040000_restore_talks_and_interviews';
import * as migration_20261216_050000_add_tokyo_design_forum from './20261216_050000_add_tokyo_design_forum';
import * as migration_20261216_060000_admin_matches_site from './20261216_060000_admin_matches_site';

export const migrations = [
  {
    up: migration_20260616_053500_add_client_details_active.up,
    down: migration_20260616_053500_add_client_details_active.down,
    name: '20260616_053500_add_client_details_active',
  },
  {
    up: migration_20260707_000000_add_module_likes.up,
    down: migration_20260707_000000_add_module_likes.down,
    name: '20260707_000000_add_module_likes',
  },
  {
    up: migration_20260708_000000_add_module_like_events.up,
    down: migration_20260708_000000_add_module_like_events.down,
    name: '20260708_000000_add_module_like_events',
  },
  {
    up: migration_20260708_190000_add_project_hide.up,
    down: migration_20260708_190000_add_project_hide.down,
    name: '20260708_190000_add_project_hide',
  },
  {
    up: migration_20260708_223000_add_module_like_event_amount.up,
    down: migration_20260708_223000_add_module_like_event_amount.down,
    name: '20260708_223000_add_module_like_event_amount',
  },
  {
    up: migration_20260708_225000_backfill_module_like_event_amount.up,
    down: migration_20260708_225000_backfill_module_like_event_amount.down,
    name: '20260708_225000_backfill_module_like_event_amount',
  },
  {
    up: migration_20260710_000000_add_browser_module.up,
    down: migration_20260710_000000_add_browser_module.down,
    name: '20260710_000000_add_browser_module',
  },
  {
    up: migration_20260714_000000_index_conversations_updated_at.up,
    down: migration_20260714_000000_index_conversations_updated_at.down,
    name: '20260714_000000_index_conversations_updated_at',
  },
  {
    up: migration_20260717_124017_add_photos_collection.up,
    down: migration_20260717_124017_add_photos_collection.down,
    name: '20260717_124017_add_photos_collection',
  },
  {
    up: migration_20260718_194126_add_page_meta_image.up,
    down: migration_20260718_194126_add_page_meta_image.down,
    name: '20260718_194126_add_page_meta_image',
  },
  {
    up: migration_20260728_000000_add_client_tags.up,
    down: migration_20260728_000000_add_client_tags.down,
    name: '20260728_000000_add_client_tags',
  },
  {
    up: migration_20260811_000000_secure_chat_ai.up,
    down: migration_20260811_000000_secure_chat_ai.down,
    name: '20260811_000000_secure_chat_ai',
  },
  {
    up: migration_20260819_000000_add_timeline_global.up,
    down: migration_20260819_000000_add_timeline_global.down,
    name: '20260819_000000_add_timeline_global',
  },
  {
    up: migration_20260819_010000_timeline_rich_text.up,
    down: migration_20260819_010000_timeline_rich_text.down,
    name: '20260819_010000_timeline_rich_text',
  },
  {
    up: migration_20260904_000000_add_approach_item_titles.up,
    down: migration_20260904_000000_add_approach_item_titles.down,
    name: '20260904_000000_add_approach_item_titles',
  },
  {
    up: migration_20260905_121312.up,
    down: migration_20260905_121312.down,
    name: '20260905_121312',
  },
  {
    up: migration_20260905_145858_add_notes_collection.up,
    down: migration_20260905_145858_add_notes_collection.down,
    name: '20260905_145858_add_notes_collection',
  },
  {
    up: migration_20260906_034551_add_note_subscribers_and_newsletter.up,
    down: migration_20260906_034551_add_note_subscribers_and_newsletter.down,
    name: '20260906_034551_add_note_subscribers_and_newsletter',
  },
  {
    up: migration_20260906_120000_add_note_highlights.up,
    down: migration_20260906_120000_add_note_highlights.down,
    name: '20260906_120000_add_note_highlights',
  },
  {
    up: migration_20260906_160000_add_note_views.up,
    down: migration_20260906_160000_add_note_views.down,
    name: '20260906_160000_add_note_views',
  },
  {
    up: migration_20260906_180000_add_highlight_locations.up,
    down: migration_20260906_180000_add_highlight_locations.down,
    name: '20260906_180000_add_highlight_locations',
  },
  {
    up: migration_20260907_120000_add_highlight_moderation.up,
    down: migration_20260907_120000_add_highlight_moderation.down,
    name: '20260907_120000_add_highlight_moderation',
  },
  {
    up: migration_20260907_200000_add_hero_slide_pills.up,
    down: migration_20260907_200000_add_hero_slide_pills.down,
    name: '20260907_200000_add_hero_slide_pills',
  },
  {
    up: migration_20260918_020000_schedule_notes.up,
    down: migration_20260918_020000_schedule_notes.down,
    name: '20260918_020000_schedule_notes',
  },
  {
    up: migration_20260922_223000_queue_engagement_notifications.up,
    down: migration_20260922_223000_queue_engagement_notifications.down,
    name: '20260922_223000_queue_engagement_notifications',
  },
  {
    up: migration_20261002_120000_queue_note_newsletters.up,
    down: migration_20261002_120000_queue_note_newsletters.down,
    name: '20261002_120000_queue_note_newsletters',
  },
  {
    up: migration_20261025_163021.up,
    down: migration_20261025_163021.down,
    name: '20261025_163021',
  },
  {
    up: migration_20261025_213255_add_note_view_like_totals.up,
    down: migration_20261025_213255_add_note_view_like_totals.down,
    name: '20261025_213255_add_note_view_like_totals'
  },
  {
    up: migration_20261026_120000_add_kale_module.up,
    down: migration_20261026_120000_add_kale_module.down,
    name: '20261026_120000_add_kale_module',
  },
  {
    up: migration_20261026_150000_add_iphone15_status_bar.up,
    down: migration_20261026_150000_add_iphone15_status_bar.down,
    name: '20261026_150000_add_iphone15_status_bar',
  },
  {
    up: migration_20261026_220000_add_project_tags.up,
    down: migration_20261026_220000_add_project_tags.down,
    name: '20261026_220000_add_project_tags',
  },
  {
    up: migration_20261130_180000_add_working_together_global.up,
    down: migration_20261130_180000_add_working_together_global.down,
    name: '20261130_180000_add_working_together_global',
  },
  {
    up: migration_20261215_120000_add_valdivia_works_global.up,
    down: migration_20261215_120000_add_valdivia_works_global.down,
    name: '20261215_120000_add_valdivia_works_global',
  },
  {
    up: migration_20261215_200000_split_valdivia_works_global.up,
    down: migration_20261215_200000_split_valdivia_works_global.down,
    name: '20261215_200000_split_valdivia_works_global',
  },
  {
    up: migration_20261215_205000_personal_page_fields.up,
    down: migration_20261215_205000_personal_page_fields.down,
    name: '20261215_205000_personal_page_fields',
  },
  {
    up: migration_20261215_210000_about_entry_locations.up,
    down: migration_20261215_210000_about_entry_locations.down,
    name: '20261215_210000_about_entry_locations',
  },
  {
    up: migration_20261215_220000_simplify_personal_home.up,
    down: migration_20261215_220000_simplify_personal_home.down,
    name: '20261215_220000_simplify_personal_home',
  },
  {
    up: migration_20261215_230000_personal_intro_and_about.up,
    down: migration_20261215_230000_personal_intro_and_about.down,
    name: '20261215_230000_personal_intro_and_about',
  },
  {
    up: migration_20261215_235000_home_talks.up,
    down: migration_20261215_235000_home_talks.down,
    name: '20261215_235000_home_talks',
  },
  {
    up: migration_20261215_240000_shorten_personal_intro.up,
    down: migration_20261215_240000_shorten_personal_intro.down,
    name: '20261215_240000_shorten_personal_intro',
  },
  {
    up: migration_20261216_000000_shorten_copy.up,
    down: migration_20261216_000000_shorten_copy.down,
    name: '20261216_000000_shorten_copy',
  },
  {
    up: migration_20261216_010000_studio_home_copy_and_order.up,
    down: migration_20261216_010000_studio_home_copy_and_order.down,
    name: '20261216_010000_studio_home_copy_and_order',
  },
  {
    up: migration_20261216_020000_working_together_copy.up,
    down: migration_20261216_020000_working_together_copy.down,
    name: '20261216_020000_working_together_copy',
  },
  {
    up: migration_20261216_030000_studio_approach_third_person.up,
    down: migration_20261216_030000_studio_approach_third_person.down,
    name: '20261216_030000_studio_approach_third_person',
  },
  {
    up: migration_20261216_040000_restore_talks_and_interviews.up,
    down: migration_20261216_040000_restore_talks_and_interviews.down,
    name: '20261216_040000_restore_talks_and_interviews',
  },
  {
    up: migration_20261216_050000_add_tokyo_design_forum.up,
    down: migration_20261216_050000_add_tokyo_design_forum.down,
    name: '20261216_050000_add_tokyo_design_forum',
  },
  {
    up: migration_20261216_060000_admin_matches_site.up,
    down: migration_20261216_060000_admin_matches_site.down,
    name: '20261216_060000_admin_matches_site',
  },
];
