--
-- PostgreSQL database dump
--

\restrict mcTzw6srEUcGc16tvVvoFPQGclS0RDUAwc17NRsFHkCGG1G5nbIhjJOsGKyRTnd

-- Dumped from database version 18.6
-- Dumped by pg_dump version 18.6

-- Started on 2026-10-13 16:35:32

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 298 (class 1259 OID 18741)
-- Name: affiliate_payout_requests; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.affiliate_payout_requests (
    id uuid NOT NULL,
    tenant_id integer,
    affiliate_id uuid,
    referral_code character varying(50),
    amount numeric(14,2) NOT NULL,
    status character varying(50),
    notes character varying(1000),
    created_at timestamp without time zone DEFAULT now(),
    method character varying(50) DEFAULT 'bank_transfer'::character varying,
    reference character varying(255),
    decision_reason character varying(1000),
    processed_by integer,
    processed_at timestamp without time zone,
    approved_at timestamp without time zone,
    paid_at timestamp without time zone,
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.affiliate_payout_requests OWNER TO postgres;

--
-- TOC entry 300 (class 1259 OID 18823)
-- Name: affiliate_settings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.affiliate_settings (
    id character varying(50) NOT NULL,
    tenant_id integer,
    default_commission_pct numeric(5,2),
    cookie_days integer,
    payout_terms character varying(2000),
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.affiliate_settings OWNER TO postgres;

--
-- TOC entry 296 (class 1259 OID 18696)
-- Name: affiliates; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.affiliates (
    id uuid NOT NULL,
    tenant_id integer,
    name character varying(255) NOT NULL,
    email character varying(255) NOT NULL,
    company character varying(255),
    audience character varying(255),
    status character varying(50),
    commission_pct numeric(5,2),
    referral_code character varying(50),
    notes character varying(1000),
    approved_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.affiliates OWNER TO postgres;

--
-- TOC entry 246 (class 1259 OID 17324)
-- Name: audit_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.audit_logs (
    id integer NOT NULL,
    tenant_id integer NOT NULL,
    user_id integer,
    user_name character varying(255),
    table_name character varying(100) NOT NULL,
    row_id uuid NOT NULL,
    action character varying(20) NOT NULL,
    description text,
    changes jsonb,
    ip_address character varying(45),
    user_agent character varying(500),
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.audit_logs OWNER TO postgres;

--
-- TOC entry 245 (class 1259 OID 17323)
-- Name: audit_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.audit_logs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.audit_logs_id_seq OWNER TO postgres;

--
-- TOC entry 6797 (class 0 OID 0)
-- Dependencies: 245
-- Name: audit_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.audit_logs_id_seq OWNED BY public.audit_logs.id;


--
-- TOC entry 242 (class 1259 OID 17248)
-- Name: automation_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.automation_logs (
    id integer NOT NULL,
    tenant_id integer,
    rule_id integer,
    entity_type character varying(50),
    entity_id integer,
    action_taken character varying(100),
    result character varying(50),
    error_message text,
    executed_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.automation_logs OWNER TO postgres;

--
-- TOC entry 241 (class 1259 OID 17247)
-- Name: automation_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.automation_logs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.automation_logs_id_seq OWNER TO postgres;

--
-- TOC entry 6798 (class 0 OID 0)
-- Dependencies: 241
-- Name: automation_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.automation_logs_id_seq OWNED BY public.automation_logs.id;


--
-- TOC entry 244 (class 1259 OID 17273)
-- Name: automation_rule_settings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.automation_rule_settings (
    id integer NOT NULL,
    tenant_id integer,
    rule_key character varying(100) NOT NULL,
    name character varying(255) NOT NULL,
    description text,
    trigger_text character varying(255),
    action_text character varying(255),
    rule_type character varying(50),
    trigger_event character varying(100),
    trigger_condition jsonb DEFAULT '{}'::jsonb,
    action_type character varying(50),
    action_config jsonb DEFAULT '{}'::jsonb,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.automation_rule_settings OWNER TO postgres;

--
-- TOC entry 243 (class 1259 OID 17272)
-- Name: automation_rule_settings_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.automation_rule_settings_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.automation_rule_settings_id_seq OWNER TO postgres;

--
-- TOC entry 6799 (class 0 OID 0)
-- Dependencies: 243
-- Name: automation_rule_settings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.automation_rule_settings_id_seq OWNED BY public.automation_rule_settings.id;


--
-- TOC entry 240 (class 1259 OID 17214)
-- Name: automation_rules; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.automation_rules (
    id integer NOT NULL,
    tenant_id integer,
    name character varying(255) NOT NULL,
    description text,
    rule_type character varying(50) NOT NULL,
    trigger_event character varying(100),
    trigger_schedule character varying(100),
    trigger_condition jsonb DEFAULT '{}'::jsonb,
    entity_type character varying(50) DEFAULT 'lead'::character varying,
    action_type character varying(50) NOT NULL,
    action_config jsonb DEFAULT '{}'::jsonb,
    is_active boolean DEFAULT true,
    priority integer DEFAULT 0,
    last_run_at timestamp without time zone,
    run_count integer DEFAULT 0,
    created_by integer,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.automation_rules OWNER TO postgres;

--
-- TOC entry 239 (class 1259 OID 17213)
-- Name: automation_rules_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.automation_rules_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.automation_rules_id_seq OWNER TO postgres;

--
-- TOC entry 6800 (class 0 OID 0)
-- Dependencies: 239
-- Name: automation_rules_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.automation_rules_id_seq OWNED BY public.automation_rules.id;


--
-- TOC entry 288 (class 1259 OID 18531)
-- Name: bank_accounts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.bank_accounts (
    id integer NOT NULL,
    tenant_id integer NOT NULL,
    name character varying(255) NOT NULL,
    account_number character varying(100),
    ifsc character varying(20),
    opening_balance numeric(14,2),
    is_active integer,
    created_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.bank_accounts OWNER TO postgres;

--
-- TOC entry 287 (class 1259 OID 18530)
-- Name: bank_accounts_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.bank_accounts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.bank_accounts_id_seq OWNER TO postgres;

--
-- TOC entry 6801 (class 0 OID 0)
-- Dependencies: 287
-- Name: bank_accounts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.bank_accounts_id_seq OWNED BY public.bank_accounts.id;


--
-- TOC entry 317 (class 1259 OID 19427)
-- Name: brand_accounts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.brand_accounts (
    id integer NOT NULL,
    tenant_id integer,
    user_id integer,
    uuid uuid NOT NULL,
    company character varying(255) NOT NULL,
    contact_name character varying(255),
    website character varying(500),
    category character varying(100),
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.brand_accounts OWNER TO postgres;

--
-- TOC entry 316 (class 1259 OID 19426)
-- Name: brand_accounts_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.brand_accounts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.brand_accounts_id_seq OWNER TO postgres;

--
-- TOC entry 6802 (class 0 OID 0)
-- Dependencies: 316
-- Name: brand_accounts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.brand_accounts_id_seq OWNED BY public.brand_accounts.id;


--
-- TOC entry 321 (class 1259 OID 19492)
-- Name: brand_campaigns; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.brand_campaigns (
    id integer NOT NULL,
    tenant_id integer NOT NULL,
    brand_user_id integer NOT NULL,
    uuid uuid NOT NULL,
    title character varying(255) NOT NULL,
    brief text,
    budget numeric(14,2),
    platform character varying(50),
    category character varying(100),
    min_followers integer,
    deadline date,
    status character varying(20),
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.brand_campaigns OWNER TO postgres;

--
-- TOC entry 320 (class 1259 OID 19491)
-- Name: brand_campaigns_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.brand_campaigns_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.brand_campaigns_id_seq OWNER TO postgres;

--
-- TOC entry 6803 (class 0 OID 0)
-- Dependencies: 320
-- Name: brand_campaigns_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.brand_campaigns_id_seq OWNED BY public.brand_campaigns.id;


--
-- TOC entry 325 (class 1259 OID 19557)
-- Name: brand_deals; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.brand_deals (
    id integer NOT NULL,
    tenant_id integer,
    brand_user_id integer,
    creator_id integer,
    uuid uuid NOT NULL,
    campaign character varying(255) NOT NULL,
    platform character varying(50),
    value numeric(14,2),
    stage character varying(50),
    start_date date,
    end_date date,
    objective text,
    usage_rights text,
    exclusivity text,
    approved integer,
    total integer,
    pending integer,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.brand_deals OWNER TO postgres;

--
-- TOC entry 324 (class 1259 OID 19556)
-- Name: brand_deals_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.brand_deals_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.brand_deals_id_seq OWNER TO postgres;

--
-- TOC entry 6804 (class 0 OID 0)
-- Dependencies: 324
-- Name: brand_deals_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.brand_deals_id_seq OWNED BY public.brand_deals.id;


--
-- TOC entry 262 (class 1259 OID 17634)
-- Name: calendar_events; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.calendar_events (
    id integer NOT NULL,
    tenant_id integer,
    uuid uuid NOT NULL,
    title character varying(255) NOT NULL,
    description text,
    event_type character varying(50),
    start_time timestamp without time zone NOT NULL,
    end_time timestamp without time zone,
    all_day boolean,
    location character varying(255),
    meeting_link character varying(500),
    attendees json,
    created_by integer,
    lead_id integer,
    contact_id integer,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.calendar_events OWNER TO postgres;

--
-- TOC entry 261 (class 1259 OID 17633)
-- Name: calendar_events_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.calendar_events_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.calendar_events_id_seq OWNER TO postgres;

--
-- TOC entry 6805 (class 0 OID 0)
-- Dependencies: 261
-- Name: calendar_events_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.calendar_events_id_seq OWNED BY public.calendar_events.id;


--
-- TOC entry 323 (class 1259 OID 19524)
-- Name: campaign_applications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.campaign_applications (
    id integer NOT NULL,
    uuid uuid NOT NULL,
    campaign_id integer NOT NULL,
    creator_id integer NOT NULL,
    pitch text,
    quote numeric(14,2),
    status character varying(20),
    deal_id integer,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.campaign_applications OWNER TO postgres;

--
-- TOC entry 322 (class 1259 OID 19523)
-- Name: campaign_applications_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.campaign_applications_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.campaign_applications_id_seq OWNER TO postgres;

--
-- TOC entry 6806 (class 0 OID 0)
-- Dependencies: 322
-- Name: campaign_applications_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.campaign_applications_id_seq OWNED BY public.campaign_applications.id;


--
-- TOC entry 286 (class 1259 OID 18489)
-- Name: cashflow_entries; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.cashflow_entries (
    id integer NOT NULL,
    uuid uuid NOT NULL,
    tenant_id integer NOT NULL,
    type character varying(50) NOT NULL,
    item character varying(255) NOT NULL,
    description text,
    party_name character varying(255) NOT NULL,
    party_email character varying(255),
    party_phone character varying(50),
    party_id integer,
    amount numeric(14,2) NOT NULL,
    paid_amount numeric(14,2),
    currency character varying(10),
    due_date date,
    paid_at timestamp without time zone,
    status character varying(50),
    notes text,
    created_by integer,
    assigned_to integer,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.cashflow_entries OWNER TO postgres;

--
-- TOC entry 285 (class 1259 OID 18488)
-- Name: cashflow_entries_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.cashflow_entries_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.cashflow_entries_id_seq OWNER TO postgres;

--
-- TOC entry 6807 (class 0 OID 0)
-- Dependencies: 285
-- Name: cashflow_entries_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.cashflow_entries_id_seq OWNED BY public.cashflow_entries.id;


--
-- TOC entry 373 (class 1259 OID 20446)
-- Name: client_portal_access; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.client_portal_access (
    id integer NOT NULL,
    tenant_id integer,
    deal_id integer,
    client_email character varying NOT NULL,
    contract_type character varying,
    title character varying,
    notes text,
    link character varying,
    file_path character varying,
    kind character varying,
    status character varying,
    created_by integer,
    created_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.client_portal_access OWNER TO postgres;

--
-- TOC entry 372 (class 1259 OID 20445)
-- Name: client_portal_access_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.client_portal_access_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.client_portal_access_id_seq OWNER TO postgres;

--
-- TOC entry 6808 (class 0 OID 0)
-- Dependencies: 372
-- Name: client_portal_access_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.client_portal_access_id_seq OWNED BY public.client_portal_access.id;


--
-- TOC entry 307 (class 1259 OID 18978)
-- Name: cms_campaigns; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.cms_campaigns (
    id uuid NOT NULL,
    slug character varying(100) NOT NULL,
    headline character varying(255) NOT NULL,
    subhead text,
    cta_label character varying(100),
    cta_url character varying(500),
    hero_image character varying(500),
    benefits jsonb,
    active boolean,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.cms_campaigns OWNER TO postgres;

--
-- TOC entry 305 (class 1259 OID 18954)
-- Name: cms_home_slides; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.cms_home_slides (
    id uuid NOT NULL,
    headline character varying(255) NOT NULL,
    subhead text,
    cta_label character varying(100),
    cta_url character varying(500),
    image_url character varying(500),
    sort_order integer,
    active boolean,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.cms_home_slides OWNER TO postgres;

--
-- TOC entry 306 (class 1259 OID 18965)
-- Name: cms_menu_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.cms_menu_items (
    id uuid NOT NULL,
    location character varying(20) NOT NULL,
    label character varying(100) NOT NULL,
    url character varying(500) NOT NULL,
    group_label character varying(100),
    sort_order integer,
    active boolean,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.cms_menu_items OWNER TO postgres;

--
-- TOC entry 303 (class 1259 OID 18917)
-- Name: cms_pages; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.cms_pages (
    id uuid NOT NULL,
    slug character varying(80) NOT NULL,
    title character varying(255) NOT NULL,
    content text,
    published boolean,
    seo_title character varying(255),
    seo_description text,
    og_image character varying(500),
    created_by integer,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.cms_pages OWNER TO postgres;

--
-- TOC entry 304 (class 1259 OID 18935)
-- Name: cms_posts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.cms_posts (
    id uuid NOT NULL,
    slug character varying(80) NOT NULL,
    title character varying(255) NOT NULL,
    excerpt text,
    body text,
    cover_image character varying(500),
    og_image character varying(500),
    seo_title character varying(255),
    seo_description text,
    tags jsonb,
    status character varying(20),
    published_at timestamp without time zone,
    reading_minutes integer,
    created_by integer,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.cms_posts OWNER TO postgres;

--
-- TOC entry 308 (class 1259 OID 18992)
-- Name: cms_seo_settings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.cms_seo_settings (
    id character varying(20) NOT NULL,
    site_name character varying(255),
    default_title character varying(255),
    default_description text,
    default_og_image character varying(500),
    twitter_handle character varying(100),
    ga_id character varying(100),
    gtm_id character varying(100),
    meta_pixel_id character varying(100),
    robots_default character varying(100),
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.cms_seo_settings OWNER TO postgres;

--
-- TOC entry 250 (class 1259 OID 17387)
-- Name: companies; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.companies (
    id integer NOT NULL,
    tenant_id integer,
    uuid uuid NOT NULL,
    name character varying(255) NOT NULL,
    industry character varying(100),
    location character varying(200),
    employees integer,
    revenue numeric(14,2),
    website character varying(500),
    phone character varying(20),
    email character varying(255),
    notes text,
    logo_url character varying(500),
    owner_id integer,
    tags json,
    status character varying(20),
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    industry_group character varying(100)
);


ALTER TABLE public.companies OWNER TO postgres;

--
-- TOC entry 249 (class 1259 OID 17386)
-- Name: companies_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.companies_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.companies_id_seq OWNER TO postgres;

--
-- TOC entry 6809 (class 0 OID 0)
-- Dependencies: 249
-- Name: companies_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.companies_id_seq OWNED BY public.companies.id;


--
-- TOC entry 252 (class 1259 OID 17416)
-- Name: contacts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.contacts (
    id integer NOT NULL,
    tenant_id integer,
    uuid uuid NOT NULL,
    first_name character varying(100) NOT NULL,
    last_name character varying(100),
    designation character varying(150),
    email character varying(255),
    phone character varying(30),
    company_id integer,
    notes text,
    linkedin_url character varying(500),
    avatar_url character varying(500),
    owner_id integer,
    tags json,
    status character varying(20),
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    industry_group character varying(100)
);


ALTER TABLE public.contacts OWNER TO postgres;

--
-- TOC entry 251 (class 1259 OID 17415)
-- Name: contacts_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.contacts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.contacts_id_seq OWNER TO postgres;

--
-- TOC entry 6810 (class 0 OID 0)
-- Dependencies: 251
-- Name: contacts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.contacts_id_seq OWNED BY public.contacts.id;


--
-- TOC entry 331 (class 1259 OID 19641)
-- Name: creator_briefs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.creator_briefs (
    id integer NOT NULL,
    tenant_id integer,
    brand_user_id integer,
    uuid uuid NOT NULL,
    creator_id integer NOT NULL,
    campaign_id integer,
    campaign_name character varying(255),
    budget numeric(14,2),
    platform character varying(50),
    deadline date,
    brief text,
    deal_id integer,
    status character varying(20),
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.creator_briefs OWNER TO postgres;

--
-- TOC entry 330 (class 1259 OID 19640)
-- Name: creator_briefs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.creator_briefs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.creator_briefs_id_seq OWNER TO postgres;

--
-- TOC entry 6811 (class 0 OID 0)
-- Dependencies: 330
-- Name: creator_briefs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.creator_briefs_id_seq OWNED BY public.creator_briefs.id;


--
-- TOC entry 319 (class 1259 OID 19456)
-- Name: creator_profiles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.creator_profiles (
    id integer NOT NULL,
    user_id integer,
    tenant_id integer,
    uuid uuid NOT NULL,
    display_name character varying(255) NOT NULL,
    handle character varying(100) NOT NULL,
    bio text,
    niche character varying(100),
    location character varying(100),
    avatar_url character varying(500),
    followers integer,
    engagement_rate numeric(5,2),
    categories json,
    is_active boolean,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.creator_profiles OWNER TO postgres;

--
-- TOC entry 318 (class 1259 OID 19455)
-- Name: creator_profiles_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.creator_profiles_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.creator_profiles_id_seq OWNER TO postgres;

--
-- TOC entry 6812 (class 0 OID 0)
-- Dependencies: 318
-- Name: creator_profiles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.creator_profiles_id_seq OWNED BY public.creator_profiles.id;


--
-- TOC entry 315 (class 1259 OID 19104)
-- Name: creators; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.creators (
    id integer NOT NULL,
    tenant_id integer,
    uuid uuid NOT NULL,
    name character varying(255) NOT NULL,
    handle character varying(100) NOT NULL,
    bio text,
    email character varying(255),
    phone character varying(20),
    followers integer,
    engagement numeric(5,2),
    category character varying(100),
    platform character varying(50),
    city character varying(100),
    country character varying(100),
    media_kit_url character varying(500),
    avatar_url character varying(500),
    custom_fields json,
    is_active boolean,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.creators OWNER TO postgres;

--
-- TOC entry 314 (class 1259 OID 19103)
-- Name: creators_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.creators_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.creators_id_seq OWNER TO postgres;

--
-- TOC entry 6813 (class 0 OID 0)
-- Dependencies: 314
-- Name: creators_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.creators_id_seq OWNED BY public.creators.id;


--
-- TOC entry 333 (class 1259 OID 19687)
-- Name: deal_comments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.deal_comments (
    id integer NOT NULL,
    deal_id integer NOT NULL,
    deliverable_id integer,
    uuid uuid NOT NULL,
    author_role character varying(20) NOT NULL,
    author_name character varying(255),
    body text NOT NULL,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.deal_comments OWNER TO postgres;

--
-- TOC entry 332 (class 1259 OID 19686)
-- Name: deal_comments_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.deal_comments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.deal_comments_id_seq OWNER TO postgres;

--
-- TOC entry 6814 (class 0 OID 0)
-- Dependencies: 332
-- Name: deal_comments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.deal_comments_id_seq OWNED BY public.deal_comments.id;


--
-- TOC entry 327 (class 1259 OID 19593)
-- Name: deal_deliverables; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.deal_deliverables (
    id integer NOT NULL,
    deal_id integer NOT NULL,
    uuid uuid NOT NULL,
    content_type character varying(50),
    quantity integer,
    platform character varying(50),
    due_date date,
    status character varying(30),
    revision_count integer,
    posted_at date,
    caption text,
    script text,
    draft_url character varying(500),
    reach integer,
    views integer,
    engagements integer,
    clicks integer,
    conversions integer,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.deal_deliverables OWNER TO postgres;

--
-- TOC entry 326 (class 1259 OID 19592)
-- Name: deal_deliverables_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.deal_deliverables_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.deal_deliverables_id_seq OWNER TO postgres;

--
-- TOC entry 6815 (class 0 OID 0)
-- Dependencies: 326
-- Name: deal_deliverables_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.deal_deliverables_id_seq OWNED BY public.deal_deliverables.id;


--
-- TOC entry 329 (class 1259 OID 19616)
-- Name: deal_invoices; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.deal_invoices (
    id integer NOT NULL,
    deal_id integer NOT NULL,
    uuid uuid NOT NULL,
    number character varying(50) NOT NULL,
    amount numeric(14,2) NOT NULL,
    tax_pct numeric(5,2),
    due_date date,
    status character varying(20),
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.deal_invoices OWNER TO postgres;

--
-- TOC entry 328 (class 1259 OID 19615)
-- Name: deal_invoices_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.deal_invoices_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.deal_invoices_id_seq OWNER TO postgres;

--
-- TOC entry 6816 (class 0 OID 0)
-- Dependencies: 328
-- Name: deal_invoices_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.deal_invoices_id_seq OWNED BY public.deal_invoices.id;


--
-- TOC entry 369 (class 1259 OID 20408)
-- Name: deal_stage_history; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.deal_stage_history (
    id integer NOT NULL,
    tenant_id integer,
    deal_id integer,
    stage character varying,
    entered_at timestamp with time zone DEFAULT now(),
    exited_at timestamp with time zone
);


ALTER TABLE public.deal_stage_history OWNER TO postgres;

--
-- TOC entry 368 (class 1259 OID 20407)
-- Name: deal_stage_history_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.deal_stage_history_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.deal_stage_history_id_seq OWNER TO postgres;

--
-- TOC entry 6817 (class 0 OID 0)
-- Dependencies: 368
-- Name: deal_stage_history_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.deal_stage_history_id_seq OWNED BY public.deal_stage_history.id;


--
-- TOC entry 341 (class 1259 OID 19809)
-- Name: edu_batches; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.edu_batches (
    id integer NOT NULL,
    tenant_id integer NOT NULL,
    setup_id integer,
    course_id integer,
    branch_id integer,
    uuid uuid NOT NULL,
    name character varying(255) NOT NULL,
    timing character varying(100),
    start_date date,
    end_date date,
    capacity integer,
    enrolled integer,
    is_active boolean,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.edu_batches OWNER TO postgres;

--
-- TOC entry 340 (class 1259 OID 19808)
-- Name: edu_batches_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.edu_batches_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.edu_batches_id_seq OWNER TO postgres;

--
-- TOC entry 6818 (class 0 OID 0)
-- Dependencies: 340
-- Name: edu_batches_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.edu_batches_id_seq OWNED BY public.edu_batches.id;


--
-- TOC entry 337 (class 1259 OID 19751)
-- Name: edu_branches; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.edu_branches (
    id integer NOT NULL,
    tenant_id integer NOT NULL,
    setup_id integer,
    uuid uuid NOT NULL,
    name character varying(255) NOT NULL,
    city character varying(100),
    address text,
    phone character varying(20),
    is_active boolean,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.edu_branches OWNER TO postgres;

--
-- TOC entry 336 (class 1259 OID 19750)
-- Name: edu_branches_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.edu_branches_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.edu_branches_id_seq OWNER TO postgres;

--
-- TOC entry 6819 (class 0 OID 0)
-- Dependencies: 336
-- Name: edu_branches_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.edu_branches_id_seq OWNED BY public.edu_branches.id;


--
-- TOC entry 339 (class 1259 OID 19780)
-- Name: edu_courses; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.edu_courses (
    id integer NOT NULL,
    tenant_id integer NOT NULL,
    setup_id integer,
    uuid uuid NOT NULL,
    name character varying(255) NOT NULL,
    mode character varying(20),
    duration_months integer,
    fee numeric(14,2),
    description text,
    is_active boolean,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.edu_courses OWNER TO postgres;

--
-- TOC entry 338 (class 1259 OID 19779)
-- Name: edu_courses_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.edu_courses_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.edu_courses_id_seq OWNER TO postgres;

--
-- TOC entry 6820 (class 0 OID 0)
-- Dependencies: 338
-- Name: edu_courses_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.edu_courses_id_seq OWNED BY public.edu_courses.id;


--
-- TOC entry 335 (class 1259 OID 19719)
-- Name: education_setups; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.education_setups (
    id integer NOT NULL,
    tenant_id integer NOT NULL,
    user_id integer NOT NULL,
    uuid uuid NOT NULL,
    business_type character varying(50) NOT NULL,
    institute_name character varying(255),
    city character varying(100),
    branches_count integer,
    programs text,
    mode character varying(20),
    fee_range character varying(100),
    notes text,
    template_group character varying(50),
    plan json,
    summary text,
    subtype character varying(50),
    status character varying(20),
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.education_setups OWNER TO postgres;

--
-- TOC entry 334 (class 1259 OID 19718)
-- Name: education_setups_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.education_setups_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.education_setups_id_seq OWNER TO postgres;

--
-- TOC entry 6821 (class 0 OID 0)
-- Dependencies: 334
-- Name: education_setups_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.education_setups_id_seq OWNED BY public.education_setups.id;


--
-- TOC entry 234 (class 1259 OID 16842)
-- Name: followup_sequence_steps; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.followup_sequence_steps (
    id integer NOT NULL,
    sequence_id integer,
    step_order integer NOT NULL,
    delay_days integer DEFAULT 0,
    action_type character varying(50) NOT NULL,
    title character varying(255) NOT NULL,
    description text,
    template text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.followup_sequence_steps OWNER TO postgres;

--
-- TOC entry 233 (class 1259 OID 16841)
-- Name: followup_sequence_steps_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.followup_sequence_steps_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.followup_sequence_steps_id_seq OWNER TO postgres;

--
-- TOC entry 6822 (class 0 OID 0)
-- Dependencies: 233
-- Name: followup_sequence_steps_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.followup_sequence_steps_id_seq OWNED BY public.followup_sequence_steps.id;


--
-- TOC entry 232 (class 1259 OID 16816)
-- Name: followup_sequences; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.followup_sequences (
    id integer NOT NULL,
    tenant_id integer,
    name character varying(255) NOT NULL,
    description text,
    is_active boolean DEFAULT true,
    total_steps integer DEFAULT 0,
    created_by integer,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.followup_sequences OWNER TO postgres;

--
-- TOC entry 231 (class 1259 OID 16815)
-- Name: followup_sequences_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.followup_sequences_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.followup_sequences_id_seq OWNER TO postgres;

--
-- TOC entry 6823 (class 0 OID 0)
-- Dependencies: 231
-- Name: followup_sequences_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.followup_sequences_id_seq OWNED BY public.followup_sequences.id;


--
-- TOC entry 236 (class 1259 OID 16863)
-- Name: followup_tasks; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.followup_tasks (
    id integer NOT NULL,
    tenant_id integer,
    lead_id integer,
    sequence_id integer,
    step_id integer,
    title character varying(255) NOT NULL,
    description text,
    action_type character varying(50),
    status character varying(50) DEFAULT 'pending'::character varying,
    priority character varying(20) DEFAULT 'medium'::character varying,
    due_date date,
    completed_at timestamp without time zone,
    completed_by integer,
    assigned_to integer,
    notes text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.followup_tasks OWNER TO postgres;

--
-- TOC entry 235 (class 1259 OID 16862)
-- Name: followup_tasks_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.followup_tasks_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.followup_tasks_id_seq OWNER TO postgres;

--
-- TOC entry 6824 (class 0 OID 0)
-- Dependencies: 235
-- Name: followup_tasks_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.followup_tasks_id_seq OWNED BY public.followup_tasks.id;


--
-- TOC entry 276 (class 1259 OID 17867)
-- Name: industries; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.industries (
    id integer NOT NULL,
    key character varying(50) NOT NULL,
    name character varying(200) NOT NULL,
    description text,
    icon character varying(100),
    price numeric(10,2),
    currency character varying(10),
    is_active boolean,
    is_public boolean,
    order_index integer,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    status character varying(20) DEFAULT 'available'::character varying,
    category character varying(50)
);


ALTER TABLE public.industries OWNER TO postgres;

--
-- TOC entry 275 (class 1259 OID 17866)
-- Name: industries_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.industries_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.industries_id_seq OWNER TO postgres;

--
-- TOC entry 6825 (class 0 OID 0)
-- Dependencies: 275
-- Name: industries_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.industries_id_seq OWNED BY public.industries.id;


--
-- TOC entry 375 (class 1259 OID 20472)
-- Name: industry_workspaces; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.industry_workspaces (
    id integer NOT NULL,
    tenant_id integer NOT NULL,
    template_key character varying(80) NOT NULL,
    industry_key character varying(80) NOT NULL,
    location_type character varying(20),
    pipeline_stages jsonb,
    modules jsonb,
    fields jsonb,
    automations jsonb,
    ai_agents jsonb,
    defaults jsonb,
    description text,
    sample_deals boolean,
    is_active boolean,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.industry_workspaces OWNER TO postgres;

--
-- TOC entry 374 (class 1259 OID 20471)
-- Name: industry_workspaces_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.industry_workspaces_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.industry_workspaces_id_seq OWNER TO postgres;

--
-- TOC entry 6826 (class 0 OID 0)
-- Dependencies: 374
-- Name: industry_workspaces_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.industry_workspaces_id_seq OWNED BY public.industry_workspaces.id;


--
-- TOC entry 371 (class 1259 OID 20427)
-- Name: invoices; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.invoices (
    id integer NOT NULL,
    tenant_id integer,
    client_id integer,
    number character varying,
    amount numeric(12,2),
    currency character varying,
    status character varying,
    issued_at timestamp with time zone DEFAULT now(),
    due_at timestamp with time zone,
    paid_at timestamp with time zone,
    notes text
);


ALTER TABLE public.invoices OWNER TO postgres;

--
-- TOC entry 370 (class 1259 OID 20426)
-- Name: invoices_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.invoices_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.invoices_id_seq OWNER TO postgres;

--
-- TOC entry 6827 (class 0 OID 0)
-- Dependencies: 370
-- Name: invoices_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.invoices_id_seq OWNED BY public.invoices.id;


--
-- TOC entry 280 (class 1259 OID 17931)
-- Name: it_projects; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.it_projects (
    id integer NOT NULL,
    uuid uuid NOT NULL,
    tenant_id integer NOT NULL,
    name character varying(255) NOT NULL,
    client_name character varying(255) NOT NULL,
    client_email character varying(255),
    stack character varying(500),
    description text,
    stage character varying(50) NOT NULL,
    value numeric(14,2),
    currency character varying(10),
    start_date date,
    end_date date,
    owner_id integer,
    created_by integer,
    lead_id integer,
    tags character varying(500),
    notes text,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.it_projects OWNER TO postgres;

--
-- TOC entry 279 (class 1259 OID 17930)
-- Name: it_projects_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.it_projects_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.it_projects_id_seq OWNER TO postgres;

--
-- TOC entry 6828 (class 0 OID 0)
-- Dependencies: 279
-- Name: it_projects_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.it_projects_id_seq OWNED BY public.it_projects.id;


--
-- TOC entry 377 (class 1259 OID 20500)
-- Name: it_proposals; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.it_proposals (
    id integer NOT NULL,
    uuid uuid NOT NULL,
    tenant_id integer NOT NULL,
    project_id integer,
    proposal_number character varying(50),
    title character varying(255) NOT NULL,
    client_name character varying(255),
    client_email character varying(255),
    client_phone character varying(20),
    client_address text,
    line_items json,
    subtotal numeric(14,2),
    discount numeric(14,2),
    tax_pct numeric(5,2),
    tax_amount numeric(14,2),
    total numeric(14,2),
    currency character varying(10),
    valid_until date,
    notes text,
    terms text,
    status character varying(20),
    sent_at timestamp without time zone,
    viewed_at timestamp without time zone,
    accepted_at timestamp without time zone,
    rejected_at timestamp without time zone,
    rejection_reason text,
    pdf_url character varying(500),
    owner_id integer,
    created_by integer,
    tags character varying(500),
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.it_proposals OWNER TO postgres;

--
-- TOC entry 376 (class 1259 OID 20499)
-- Name: it_proposals_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.it_proposals_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.it_proposals_id_seq OWNER TO postgres;

--
-- TOC entry 6829 (class 0 OID 0)
-- Dependencies: 376
-- Name: it_proposals_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.it_proposals_id_seq OWNED BY public.it_proposals.id;


--
-- TOC entry 282 (class 1259 OID 17980)
-- Name: it_tickets; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.it_tickets (
    id integer NOT NULL,
    uuid uuid NOT NULL,
    tenant_id integer NOT NULL,
    project_id integer,
    title character varying(500) NOT NULL,
    description text,
    type character varying(30) NOT NULL,
    priority character varying(20) NOT NULL,
    status character varying(30) NOT NULL,
    due_date date,
    resolved_at timestamp without time zone,
    closed_at timestamp without time zone,
    assignee_id integer,
    created_by integer,
    tags character varying(500),
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.it_tickets OWNER TO postgres;

--
-- TOC entry 281 (class 1259 OID 17979)
-- Name: it_tickets_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.it_tickets_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.it_tickets_id_seq OWNER TO postgres;

--
-- TOC entry 6830 (class 0 OID 0)
-- Dependencies: 281
-- Name: it_tickets_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.it_tickets_id_seq OWNED BY public.it_tickets.id;


--
-- TOC entry 274 (class 1259 OID 17834)
-- Name: landing_events; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.landing_events (
    id integer NOT NULL,
    uuid uuid NOT NULL,
    tenant_id integer NOT NULL,
    landing_slug character varying(100) NOT NULL,
    event_type character varying(30) NOT NULL,
    session_id character varying(100) NOT NULL,
    source character varying(200),
    page_url character varying(1000),
    user_agent character varying(500),
    ip_address character varying(45),
    country character varying(100),
    city character varying(100),
    form_data json,
    extra_data json,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    utm_source character varying
);


ALTER TABLE public.landing_events OWNER TO postgres;

--
-- TOC entry 273 (class 1259 OID 17833)
-- Name: landing_events_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.landing_events_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.landing_events_id_seq OWNER TO postgres;

--
-- TOC entry 6831 (class 0 OID 0)
-- Dependencies: 273
-- Name: landing_events_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.landing_events_id_seq OWNED BY public.landing_events.id;


--
-- TOC entry 297 (class 1259 OID 18717)
-- Name: lead_campaigns; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.lead_campaigns (
    id uuid NOT NULL,
    tenant_id integer,
    name character varying(255) NOT NULL,
    code character varying(255) NOT NULL,
    channel_id uuid,
    budget numeric(14,2),
    is_active boolean,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.lead_campaigns OWNER TO postgres;

--
-- TOC entry 295 (class 1259 OID 18675)
-- Name: lead_channels; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.lead_channels (
    id uuid NOT NULL,
    tenant_id integer,
    name character varying(255) NOT NULL,
    slug character varying(255) NOT NULL,
    kind character varying(50) NOT NULL,
    default_group_slug character varying(100),
    default_pack_slug character varying(100),
    monthly_cost numeric(14,2),
    is_active boolean,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.lead_channels OWNER TO postgres;

--
-- TOC entry 299 (class 1259 OID 18766)
-- Name: lead_conversions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.lead_conversions (
    id uuid NOT NULL,
    tenant_id integer,
    channel_id uuid,
    campaign_id uuid,
    lead_id integer,
    industry_group character varying(100),
    stage character varying(50),
    status character varying(50),
    revenue numeric(14,2),
    occurred_at timestamp without time zone DEFAULT now(),
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.lead_conversions OWNER TO postgres;

--
-- TOC entry 238 (class 1259 OID 16912)
-- Name: lead_responses; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.lead_responses (
    id integer NOT NULL,
    tenant_id integer,
    lead_id integer,
    response_type character varying(50),
    response_text text,
    responded_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    created_by integer
);


ALTER TABLE public.lead_responses OWNER TO postgres;

--
-- TOC entry 237 (class 1259 OID 16911)
-- Name: lead_responses_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.lead_responses_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.lead_responses_id_seq OWNER TO postgres;

--
-- TOC entry 6832 (class 0 OID 0)
-- Dependencies: 237
-- Name: lead_responses_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.lead_responses_id_seq OWNED BY public.lead_responses.id;


--
-- TOC entry 254 (class 1259 OID 17450)
-- Name: leads; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.leads (
    id integer NOT NULL,
    tenant_id integer,
    uuid uuid NOT NULL,
    name character varying(200),
    email character varying(255) NOT NULL,
    phone character varying(20),
    company_name character varying(255),
    designation character varying(150),
    website character varying(500),
    industry character varying(100),
    country character varying(100),
    city character varying(100),
    message text,
    contact_person character varying(255),
    source character varying(100),
    status character varying(50),
    priority character varying(20),
    industry_group character varying(50),
    estimated_value numeric(14,2),
    expected_close_date date,
    company_id integer,
    contact_id integer,
    assigned_to integer,
    followup_sequence_id integer,
    score integer,
    custom_fields json,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    affiliate_id uuid
);


ALTER TABLE public.leads OWNER TO postgres;

--
-- TOC entry 253 (class 1259 OID 17449)
-- Name: leads_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.leads_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.leads_id_seq OWNER TO postgres;

--
-- TOC entry 6833 (class 0 OID 0)
-- Dependencies: 253
-- Name: leads_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.leads_id_seq OWNED BY public.leads.id;


--
-- TOC entry 264 (class 1259 OID 17673)
-- Name: meetings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.meetings (
    id integer NOT NULL,
    tenant_id integer,
    uuid uuid NOT NULL,
    title character varying(255) NOT NULL,
    description text,
    agenda text,
    scheduled_at timestamp without time zone NOT NULL,
    duration_minutes integer,
    status character varying(50),
    meeting_type character varying(50),
    location character varying(255),
    meeting_link character varying(500),
    attendees json,
    notes text,
    outcome text,
    created_by integer,
    lead_id integer,
    contact_id integer,
    company_id integer,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    industry_group character varying(100)
);


ALTER TABLE public.meetings OWNER TO postgres;

--
-- TOC entry 263 (class 1259 OID 17672)
-- Name: meetings_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.meetings_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.meetings_id_seq OWNER TO postgres;

--
-- TOC entry 6834 (class 0 OID 0)
-- Dependencies: 263
-- Name: meetings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.meetings_id_seq OWNED BY public.meetings.id;


--
-- TOC entry 272 (class 1259 OID 17798)
-- Name: notifications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.notifications (
    id integer NOT NULL,
    uuid uuid NOT NULL,
    user_id integer NOT NULL,
    tenant_id integer,
    type character varying(50) NOT NULL,
    title character varying(255) NOT NULL,
    message text,
    is_read boolean NOT NULL,
    read_at timestamp without time zone,
    entity_type character varying(50),
    entity_id integer,
    action_url character varying(500),
    extra_data json,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.notifications OWNER TO postgres;

--
-- TOC entry 271 (class 1259 OID 17797)
-- Name: notifications_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.notifications_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.notifications_id_seq OWNER TO postgres;

--
-- TOC entry 6835 (class 0 OID 0)
-- Dependencies: 271
-- Name: notifications_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.notifications_id_seq OWNED BY public.notifications.id;


--
-- TOC entry 301 (class 1259 OID 18846)
-- Name: pack_configs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.pack_configs (
    id uuid NOT NULL,
    tenant_id integer,
    group_slug character varying(100) NOT NULL,
    pack_slug character varying(100) NOT NULL,
    name character varying(255),
    tagline character varying(500),
    description text,
    gradient character varying(255),
    record_label character varying(100),
    record_label_plural character varying(100),
    party_label character varying(100),
    value_label character varying(100),
    stages json,
    won_stages json,
    lost_stages json,
    fields json,
    kpi_labels json,
    verifications json,
    agents json,
    is_custom boolean,
    archived_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.pack_configs OWNER TO postgres;

--
-- TOC entry 292 (class 1259 OID 18618)
-- Name: pack_documents; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.pack_documents (
    id uuid NOT NULL,
    record_id uuid,
    name character varying(255) NOT NULL,
    doc_type character varying(50),
    status character varying(50),
    storage_path character varying(500),
    uploaded_by integer,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.pack_documents OWNER TO postgres;

--
-- TOC entry 293 (class 1259 OID 18640)
-- Name: pack_payments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.pack_payments (
    id uuid NOT NULL,
    record_id uuid,
    kind character varying(50),
    label character varying(255) NOT NULL,
    amount numeric(14,2) NOT NULL,
    currency character varying(10),
    status character varying(50),
    due_date timestamp without time zone,
    paid_at timestamp without time zone,
    reference character varying(255),
    method character varying(50),
    decision_note text,
    created_at timestamp without time zone DEFAULT now(),
    payer_note text,
    submitted_at timestamp without time zone,
    submitted_by integer,
    created_by integer,
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.pack_payments OWNER TO postgres;

--
-- TOC entry 291 (class 1259 OID 18586)
-- Name: pack_records; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.pack_records (
    id uuid NOT NULL,
    tenant_id integer,
    group_slug character varying(100) NOT NULL,
    pack_slug character varying(100) NOT NULL,
    title character varying(255) NOT NULL,
    stage character varying(50),
    value numeric(14,2),
    contact_name character varying(255),
    contact_email character varying(255),
    city character varying(100),
    owner_id integer,
    won boolean,
    deleted_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    contact_phone character varying(50),
    notes text
);


ALTER TABLE public.pack_records OWNER TO postgres;

--
-- TOC entry 290 (class 1259 OID 18549)
-- Name: payment_entries; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.payment_entries (
    id integer NOT NULL,
    tenant_id integer NOT NULL,
    bank_account_id integer,
    direction character varying(3) NOT NULL,
    category character varying(50) NOT NULL,
    party character varying(255) NOT NULL,
    amount numeric(14,2) NOT NULL,
    utr character varying(100),
    memo text,
    entry_date date DEFAULT CURRENT_DATE NOT NULL,
    created_by integer,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone,
    CONSTRAINT ck_payment_direction CHECK (((direction)::text = ANY ((ARRAY['in'::character varying, 'out'::character varying])::text[])))
);


ALTER TABLE public.payment_entries OWNER TO postgres;

--
-- TOC entry 289 (class 1259 OID 18548)
-- Name: payment_entries_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.payment_entries_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.payment_entries_id_seq OWNER TO postgres;

--
-- TOC entry 6836 (class 0 OID 0)
-- Dependencies: 289
-- Name: payment_entries_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.payment_entries_id_seq OWNED BY public.payment_entries.id;


--
-- TOC entry 311 (class 1259 OID 19026)
-- Name: payout_accounts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.payout_accounts (
    id integer NOT NULL,
    tenant_id integer NOT NULL,
    uuid uuid NOT NULL,
    user_id integer NOT NULL,
    affiliate_id uuid,
    holder_name character varying(255) NOT NULL,
    bank_name character varying(255),
    account_number character varying(50),
    ifsc character varying(20),
    upi_id character varying(100),
    balance numeric(14,2) NOT NULL,
    is_demo boolean NOT NULL,
    is_active boolean NOT NULL,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.payout_accounts OWNER TO postgres;

--
-- TOC entry 310 (class 1259 OID 19025)
-- Name: payout_accounts_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.payout_accounts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.payout_accounts_id_seq OWNER TO postgres;

--
-- TOC entry 6837 (class 0 OID 0)
-- Dependencies: 310
-- Name: payout_accounts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.payout_accounts_id_seq OWNED BY public.payout_accounts.id;


--
-- TOC entry 313 (class 1259 OID 19067)
-- Name: payout_transfers; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.payout_transfers (
    id integer NOT NULL,
    tenant_id integer NOT NULL,
    uuid uuid NOT NULL,
    account_id integer NOT NULL,
    amount numeric(14,2) NOT NULL,
    utr character varying(100),
    note text,
    created_by integer,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.payout_transfers OWNER TO postgres;

--
-- TOC entry 312 (class 1259 OID 19066)
-- Name: payout_transfers_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.payout_transfers_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.payout_transfers_id_seq OWNER TO postgres;

--
-- TOC entry 6838 (class 0 OID 0)
-- Dependencies: 312
-- Name: payout_transfers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.payout_transfers_id_seq OWNED BY public.payout_transfers.id;


--
-- TOC entry 302 (class 1259 OID 18886)
-- Name: proposal_events; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.proposal_events (
    id uuid NOT NULL,
    proposal_id integer NOT NULL,
    tenant_id integer,
    event_type character varying(50) NOT NULL,
    description text,
    actor_id integer,
    metadata jsonb,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.proposal_events OWNER TO postgres;

--
-- TOC entry 248 (class 1259 OID 17361)
-- Name: proposal_templates; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.proposal_templates (
    id integer NOT NULL,
    tenant_id integer,
    title character varying(255) NOT NULL,
    description text,
    category character varying(100),
    owner_label character varying(200),
    amount numeric(12,2),
    currency character varying(10),
    terms text,
    content json,
    shared_with_team boolean,
    created_by integer,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.proposal_templates OWNER TO postgres;

--
-- TOC entry 247 (class 1259 OID 17360)
-- Name: proposal_templates_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.proposal_templates_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.proposal_templates_id_seq OWNER TO postgres;

--
-- TOC entry 6839 (class 0 OID 0)
-- Dependencies: 247
-- Name: proposal_templates_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.proposal_templates_id_seq OWNED BY public.proposal_templates.id;


--
-- TOC entry 258 (class 1259 OID 17541)
-- Name: proposals; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.proposals (
    id integer NOT NULL,
    tenant_id integer,
    uuid uuid NOT NULL,
    lead_id integer,
    title character varying(255) NOT NULL,
    description text,
    amount numeric(12,2),
    currency character varying(10),
    status character varying(50),
    valid_until date,
    terms text,
    public_token character varying(255),
    probability integer,
    close_date date,
    owner character varying(200),
    version character varying(20),
    approval_status character varying(50),
    pipeline_stage character varying(50),
    lead_name character varying(200),
    template_id integer,
    sent_at timestamp without time zone,
    viewed_at timestamp without time zone,
    accepted_at timestamp without time zone,
    declined_at timestamp without time zone,
    created_by integer,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    contact_id integer,
    contact_name character varying(200),
    contact_email character varying(255),
    company_name character varying(200),
    notes text,
    document_content text,
    industry character varying(50)
);


ALTER TABLE public.proposals OWNER TO postgres;

--
-- TOC entry 257 (class 1259 OID 17540)
-- Name: proposals_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.proposals_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.proposals_id_seq OWNER TO postgres;

--
-- TOC entry 6840 (class 0 OID 0)
-- Dependencies: 257
-- Name: proposals_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.proposals_id_seq OWNED BY public.proposals.id;


--
-- TOC entry 351 (class 1259 OID 19969)
-- Name: re_assignment_rules; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.re_assignment_rules (
    id integer NOT NULL,
    tenant_id integer NOT NULL,
    name character varying(255) NOT NULL,
    city character varying(100),
    segment character varying(30),
    budget_min numeric(14,2),
    budget_max numeric(14,2),
    team character varying(100) NOT NULL,
    agent_id integer,
    priority integer,
    active boolean,
    owner_id integer,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.re_assignment_rules OWNER TO postgres;

--
-- TOC entry 350 (class 1259 OID 19968)
-- Name: re_assignment_rules_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.re_assignment_rules_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.re_assignment_rules_id_seq OWNER TO postgres;

--
-- TOC entry 6841 (class 0 OID 0)
-- Dependencies: 350
-- Name: re_assignment_rules_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.re_assignment_rules_id_seq OWNED BY public.re_assignment_rules.id;


--
-- TOC entry 349 (class 1259 OID 19940)
-- Name: re_channel_partners; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.re_channel_partners (
    id integer NOT NULL,
    tenant_id integer NOT NULL,
    uuid uuid NOT NULL,
    name character varying(255) NOT NULL,
    company character varying(255),
    phone character varying(20),
    email character varying(255),
    city character varying(100),
    rera_number character varying(100),
    specialization character varying(255),
    commission_pct numeric(5,2),
    owner_id integer,
    is_active boolean,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.re_channel_partners OWNER TO postgres;

--
-- TOC entry 348 (class 1259 OID 19939)
-- Name: re_channel_partners_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.re_channel_partners_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.re_channel_partners_id_seq OWNER TO postgres;

--
-- TOC entry 6842 (class 0 OID 0)
-- Dependencies: 348
-- Name: re_channel_partners_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.re_channel_partners_id_seq OWNED BY public.re_channel_partners.id;


--
-- TOC entry 345 (class 1259 OID 19880)
-- Name: re_clients; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.re_clients (
    id integer NOT NULL,
    tenant_id integer NOT NULL,
    uuid uuid NOT NULL,
    full_name character varying(255) NOT NULL,
    phone character varying(20),
    alt_phone character varying(20),
    whatsapp character varying(20),
    email character varying(255),
    occupation character varying(100),
    source character varying(50),
    channel_partner_id integer,
    referred_by character varying(255),
    intent character varying(20),
    segment character varying(30),
    preferred_city character varying(100),
    preferred_location character varying(255),
    bhk integer,
    budget_min numeric(14,2),
    budget_max numeric(14,2),
    size_min numeric(10,2),
    possession_pref character varying(100),
    purpose character varying(30),
    timeline_days integer,
    loan_required boolean,
    down_payment numeric(14,2),
    requirement text,
    status character varying(30),
    temperature character varying(20),
    lost_reason character varying(100),
    last_contacted_at timestamp without time zone,
    assigned_team character varying(100),
    agent_id integer,
    ai_score integer,
    ai_score_reason text,
    kyc_status character varying(30),
    kyc_documents json,
    converted_deal_id integer,
    owner_id integer,
    custom_fields json,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.re_clients OWNER TO postgres;

--
-- TOC entry 344 (class 1259 OID 19879)
-- Name: re_clients_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.re_clients_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.re_clients_id_seq OWNER TO postgres;

--
-- TOC entry 6843 (class 0 OID 0)
-- Dependencies: 344
-- Name: re_clients_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.re_clients_id_seq OWNED BY public.re_clients.id;


--
-- TOC entry 365 (class 1259 OID 20246)
-- Name: re_commissions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.re_commissions (
    id integer NOT NULL,
    tenant_id integer NOT NULL,
    deal_id integer NOT NULL,
    partner_id integer NOT NULL,
    booking_value numeric(14,2) NOT NULL,
    pct numeric(5,2) NOT NULL,
    amount numeric(14,2) NOT NULL,
    tds_pct numeric(5,2),
    status character varying(30),
    paid_on date,
    reference character varying(100),
    owner_id integer,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.re_commissions OWNER TO postgres;

--
-- TOC entry 364 (class 1259 OID 20245)
-- Name: re_commissions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.re_commissions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.re_commissions_id_seq OWNER TO postgres;

--
-- TOC entry 6844 (class 0 OID 0)
-- Dependencies: 364
-- Name: re_commissions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.re_commissions_id_seq OWNED BY public.re_commissions.id;


--
-- TOC entry 347 (class 1259 OID 19912)
-- Name: re_deals; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.re_deals (
    id integer NOT NULL,
    tenant_id integer NOT NULL,
    uuid uuid NOT NULL,
    client_id integer,
    property_id integer,
    project_id integer,
    buyer_user_id integer,
    buyer_email character varying(255),
    buyer_name character varying(255),
    buyer_phone character varying(20),
    client_name character varying(255),
    client_phone character varying(20),
    property_title character varying(255),
    property_tower character varying(50),
    property_unit_no character varying(50),
    property_location character varying(255),
    property_city character varying(100),
    expected_value numeric(14,2),
    final_value numeric(14,2),
    discount numeric(14,2),
    discount_pct numeric(5,2),
    booking_amount numeric(14,2),
    stage character varying(40),
    doc_status character varying(20),
    channel_partner_id integer,
    owner_id integer,
    agent_id integer,
    booking_date date,
    closed_at timestamp without time zone,
    next_action_at timestamp without time zone,
    notes text,
    custom_fields json,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.re_deals OWNER TO postgres;

--
-- TOC entry 346 (class 1259 OID 19911)
-- Name: re_deals_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.re_deals_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.re_deals_id_seq OWNER TO postgres;

--
-- TOC entry 6845 (class 0 OID 0)
-- Dependencies: 346
-- Name: re_deals_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.re_deals_id_seq OWNED BY public.re_deals.id;


--
-- TOC entry 359 (class 1259 OID 20126)
-- Name: re_documents; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.re_documents (
    id integer NOT NULL,
    tenant_id integer NOT NULL,
    deal_id integer NOT NULL,
    uuid uuid NOT NULL,
    doc_type character varying(100) NOT NULL,
    file_url character varying(500),
    file_name character varying(255),
    file_size integer,
    status character varying(30),
    uploaded_by integer,
    verified_by integer,
    verified_at timestamp without time zone,
    rejection_reason text,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.re_documents OWNER TO postgres;

--
-- TOC entry 358 (class 1259 OID 20125)
-- Name: re_documents_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.re_documents_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.re_documents_id_seq OWNER TO postgres;

--
-- TOC entry 6846 (class 0 OID 0)
-- Dependencies: 358
-- Name: re_documents_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.re_documents_id_seq OWNED BY public.re_documents.id;


--
-- TOC entry 355 (class 1259 OID 20045)
-- Name: re_followups; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.re_followups (
    id integer NOT NULL,
    tenant_id integer NOT NULL,
    uuid uuid NOT NULL,
    client_id integer NOT NULL,
    kind character varying(50),
    due_at timestamp without time zone,
    done boolean,
    done_at timestamp without time zone,
    notes text,
    owner_id integer,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.re_followups OWNER TO postgres;

--
-- TOC entry 354 (class 1259 OID 20044)
-- Name: re_followups_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.re_followups_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.re_followups_id_seq OWNER TO postgres;

--
-- TOC entry 6847 (class 0 OID 0)
-- Dependencies: 354
-- Name: re_followups_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.re_followups_id_seq OWNED BY public.re_followups.id;


--
-- TOC entry 363 (class 1259 OID 20207)
-- Name: re_loans; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.re_loans (
    id integer NOT NULL,
    tenant_id integer NOT NULL,
    deal_id integer NOT NULL,
    client_id integer,
    bank character varying(255) NOT NULL,
    amount numeric(14,2),
    officer character varying(255),
    status character varying(30),
    owner_id integer,
    notes text,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.re_loans OWNER TO postgres;

--
-- TOC entry 362 (class 1259 OID 20206)
-- Name: re_loans_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.re_loans_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.re_loans_id_seq OWNER TO postgres;

--
-- TOC entry 6848 (class 0 OID 0)
-- Dependencies: 362
-- Name: re_loans_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.re_loans_id_seq OWNED BY public.re_loans.id;


--
-- TOC entry 361 (class 1259 OID 20168)
-- Name: re_negotiations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.re_negotiations (
    id integer NOT NULL,
    tenant_id integer NOT NULL,
    deal_id integer NOT NULL,
    list_price numeric(14,2),
    customer_offer numeric(14,2),
    seller_quote numeric(14,2),
    final_price numeric(14,2) NOT NULL,
    discount_pct numeric(5,2),
    status character varying(30),
    approval_level character varying(30),
    approved_by integer,
    approved_at timestamp without time zone,
    note text,
    owner_id integer,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.re_negotiations OWNER TO postgres;

--
-- TOC entry 360 (class 1259 OID 20167)
-- Name: re_negotiations_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.re_negotiations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.re_negotiations_id_seq OWNER TO postgres;

--
-- TOC entry 6849 (class 0 OID 0)
-- Dependencies: 360
-- Name: re_negotiations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.re_negotiations_id_seq OWNED BY public.re_negotiations.id;


--
-- TOC entry 357 (class 1259 OID 20081)
-- Name: re_payment_schedule; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.re_payment_schedule (
    id integer NOT NULL,
    tenant_id integer NOT NULL,
    deal_id integer NOT NULL,
    uuid uuid NOT NULL,
    milestone character varying(255) NOT NULL,
    amount numeric(14,2) NOT NULL,
    paid_amount numeric(14,2),
    due_date date,
    paid_on date,
    reference character varying(100),
    status character varying(30),
    reported_at timestamp without time zone,
    reported_amount numeric(14,2),
    reported_ref character varying(100),
    confirmed_at timestamp without time zone,
    confirmed_by integer,
    notes text,
    owner_id integer,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.re_payment_schedule OWNER TO postgres;

--
-- TOC entry 356 (class 1259 OID 20080)
-- Name: re_payment_schedule_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.re_payment_schedule_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.re_payment_schedule_id_seq OWNER TO postgres;

--
-- TOC entry 6850 (class 0 OID 0)
-- Dependencies: 356
-- Name: re_payment_schedule_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.re_payment_schedule_id_seq OWNED BY public.re_payment_schedule.id;


--
-- TOC entry 343 (class 1259 OID 19848)
-- Name: re_projects; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.re_projects (
    id integer NOT NULL,
    tenant_id integer NOT NULL,
    uuid uuid NOT NULL,
    name character varying(255) NOT NULL,
    developer character varying(255),
    city character varying(100),
    location character varying(255),
    rera_number character varying(100),
    project_type character varying(50),
    total_units integer,
    towers integer,
    floors integer,
    amenities text,
    payment_plans text,
    brochure_url character varying(500),
    possession_date date,
    price_min numeric(14,2),
    price_max numeric(14,2),
    owner_id integer,
    is_active boolean,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.re_projects OWNER TO postgres;

--
-- TOC entry 342 (class 1259 OID 19847)
-- Name: re_projects_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.re_projects_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.re_projects_id_seq OWNER TO postgres;

--
-- TOC entry 6851 (class 0 OID 0)
-- Dependencies: 342
-- Name: re_projects_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.re_projects_id_seq OWNED BY public.re_projects.id;


--
-- TOC entry 353 (class 1259 OID 20002)
-- Name: re_properties; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.re_properties (
    id integer NOT NULL,
    tenant_id integer NOT NULL,
    uuid uuid NOT NULL,
    project_id integer,
    title character varying(255) NOT NULL,
    tower character varying(50),
    floor_no integer,
    unit_no character varying(50),
    property_type character varying(50),
    bhk integer,
    bedrooms integer,
    bathrooms integer,
    balconies integer,
    carpet_area numeric(10,2),
    super_area numeric(10,2),
    area_sqft numeric(10,2),
    facing character varying(30),
    furnishing character varying(50),
    parking integer,
    construction_status character varying(50),
    price numeric(14,2),
    city character varying(100),
    location character varying(255),
    rera_number character varying(100),
    possession_date date,
    inventory_status character varying(30),
    status character varying(30),
    listing_type character varying(20),
    images json,
    owner_id integer,
    is_active boolean,
    custom_fields json,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.re_properties OWNER TO postgres;

--
-- TOC entry 352 (class 1259 OID 20001)
-- Name: re_properties_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.re_properties_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.re_properties_id_seq OWNER TO postgres;

--
-- TOC entry 6852 (class 0 OID 0)
-- Dependencies: 352
-- Name: re_properties_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.re_properties_id_seq OWNED BY public.re_properties.id;


--
-- TOC entry 367 (class 1259 OID 20287)
-- Name: re_site_visits; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.re_site_visits (
    id integer NOT NULL,
    tenant_id integer NOT NULL,
    uuid uuid NOT NULL,
    client_id integer,
    property_id integer,
    project_id integer,
    deal_id integer,
    scheduled_at timestamp without time zone,
    checkin_at timestamp without time zone,
    checkout_at timestamp without time zone,
    checkin_method character varying(20),
    lat numeric(10,6),
    lng numeric(10,6),
    agent_name character varying(255),
    meeting_point character varying(255),
    status character varying(30),
    interest integer,
    feedback json,
    notes text,
    next_action character varying(255),
    ai_summary text,
    owner_id integer,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.re_site_visits OWNER TO postgres;

--
-- TOC entry 366 (class 1259 OID 20286)
-- Name: re_site_visits_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.re_site_visits_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.re_site_visits_id_seq OWNER TO postgres;

--
-- TOC entry 6853 (class 0 OID 0)
-- Dependencies: 366
-- Name: re_site_visits_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.re_site_visits_id_seq OWNED BY public.re_site_visits.id;


--
-- TOC entry 284 (class 1259 OID 18033)
-- Name: role_change_history; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.role_change_history (
    id integer NOT NULL,
    uuid uuid NOT NULL,
    tenant_id integer NOT NULL,
    user_id integer NOT NULL,
    user_name character varying(255),
    user_email character varying(255),
    actor_id integer,
    actor_name character varying(255),
    actor_email character varying(255),
    old_role character varying(50) NOT NULL,
    new_role character varying(50) NOT NULL,
    notes text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.role_change_history OWNER TO postgres;

--
-- TOC entry 283 (class 1259 OID 18032)
-- Name: role_change_history_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.role_change_history_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.role_change_history_id_seq OWNER TO postgres;

--
-- TOC entry 6854 (class 0 OID 0)
-- Dependencies: 283
-- Name: role_change_history_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.role_change_history_id_seq OWNED BY public.role_change_history.id;


--
-- TOC entry 224 (class 1259 OID 16524)
-- Name: roles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.roles (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    label character varying(100),
    description text,
    level integer DEFAULT 0,
    permissions jsonb DEFAULT '[]'::jsonb,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.roles OWNER TO postgres;

--
-- TOC entry 223 (class 1259 OID 16523)
-- Name: roles_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.roles_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.roles_id_seq OWNER TO postgres;

--
-- TOC entry 6855 (class 0 OID 0)
-- Dependencies: 223
-- Name: roles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.roles_id_seq OWNED BY public.roles.id;


--
-- TOC entry 383 (class 1259 OID 20613)
-- Name: system_settings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.system_settings (
    id integer NOT NULL,
    bharat_verify_balance numeric(14,2),
    bharat_verify_last_synced_at timestamp with time zone,
    updated_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.system_settings OWNER TO postgres;

--
-- TOC entry 382 (class 1259 OID 20612)
-- Name: system_settings_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.system_settings_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.system_settings_id_seq OWNER TO postgres;

--
-- TOC entry 6856 (class 0 OID 0)
-- Dependencies: 382
-- Name: system_settings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.system_settings_id_seq OWNED BY public.system_settings.id;


--
-- TOC entry 268 (class 1259 OID 17742)
-- Name: task_attachments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.task_attachments (
    id integer NOT NULL,
    task_id integer,
    file_name character varying(255) NOT NULL,
    file_url character varying(500) NOT NULL,
    file_size integer,
    file_type character varying(100),
    uploaded_by integer,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.task_attachments OWNER TO postgres;

--
-- TOC entry 267 (class 1259 OID 17741)
-- Name: task_attachments_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.task_attachments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.task_attachments_id_seq OWNER TO postgres;

--
-- TOC entry 6857 (class 0 OID 0)
-- Dependencies: 267
-- Name: task_attachments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.task_attachments_id_seq OWNED BY public.task_attachments.id;


--
-- TOC entry 260 (class 1259 OID 17584)
-- Name: tasks; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tasks (
    id integer NOT NULL,
    tenant_id integer,
    uuid uuid NOT NULL,
    title character varying(255) NOT NULL,
    description text,
    status character varying(50),
    priority character varying(20),
    due_date date,
    completed_at timestamp without time zone,
    assigned_to integer,
    created_by integer,
    lead_id integer,
    contact_id integer,
    company_id integer,
    deal_id integer,
    tags json,
    attachments json,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    industry_group character varying(100)
);


ALTER TABLE public.tasks OWNER TO postgres;

--
-- TOC entry 259 (class 1259 OID 17583)
-- Name: tasks_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.tasks_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.tasks_id_seq OWNER TO postgres;

--
-- TOC entry 6858 (class 0 OID 0)
-- Dependencies: 259
-- Name: tasks_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.tasks_id_seq OWNED BY public.tasks.id;


--
-- TOC entry 278 (class 1259 OID 17884)
-- Name: tenant_industries; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tenant_industries (
    id integer NOT NULL,
    uuid uuid NOT NULL,
    tenant_id integer NOT NULL,
    industry_id integer NOT NULL,
    granted_by integer,
    status character varying(30),
    granted_at timestamp without time zone DEFAULT now(),
    expires_at timestamp without time zone,
    revoked_at timestamp without time zone,
    notes text,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.tenant_industries OWNER TO postgres;

--
-- TOC entry 277 (class 1259 OID 17883)
-- Name: tenant_industries_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.tenant_industries_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.tenant_industries_id_seq OWNER TO postgres;

--
-- TOC entry 6859 (class 0 OID 0)
-- Dependencies: 277
-- Name: tenant_industries_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.tenant_industries_id_seq OWNED BY public.tenant_industries.id;


--
-- TOC entry 230 (class 1259 OID 16795)
-- Name: tenant_stages; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tenant_stages (
    id integer NOT NULL,
    tenant_id integer,
    name character varying(100) NOT NULL,
    color character varying(50) DEFAULT '#3B82F6'::character varying,
    order_index integer DEFAULT 0,
    is_won boolean DEFAULT false,
    is_lost boolean DEFAULT false,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.tenant_stages OWNER TO postgres;

--
-- TOC entry 229 (class 1259 OID 16794)
-- Name: tenant_stages_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.tenant_stages_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.tenant_stages_id_seq OWNER TO postgres;

--
-- TOC entry 6860 (class 0 OID 0)
-- Dependencies: 229
-- Name: tenant_stages_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.tenant_stages_id_seq OWNED BY public.tenant_stages.id;


--
-- TOC entry 222 (class 1259 OID 16506)
-- Name: tenants; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tenants (
    id integer NOT NULL,
    name character varying(200) NOT NULL,
    subdomain character varying(100),
    branding jsonb DEFAULT '{}'::jsonb,
    settings jsonb DEFAULT '{}'::jsonb,
    status character varying(20) DEFAULT 'active'::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    webhook_id character varying(100),
    api_key character varying(255),
    auto_followup_enabled boolean DEFAULT false,
    default_followup_sequence_id integer,
    default_assignee_id integer,
    industry_template character varying(50),
    plan character varying(50) DEFAULT 'lite'::character varying,
    tagline character varying(500),
    primary_color character varying(20) DEFAULT '#4F46E5'::character varying,
    accent_color character varying(20) DEFAULT '#a855f7'::character varying,
    logo_url character varying(500),
    custom_domain character varying(255)
);


ALTER TABLE public.tenants OWNER TO postgres;

--
-- TOC entry 221 (class 1259 OID 16505)
-- Name: tenants_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.tenants_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.tenants_id_seq OWNER TO postgres;

--
-- TOC entry 6861 (class 0 OID 0)
-- Dependencies: 221
-- Name: tenants_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.tenants_id_seq OWNED BY public.tenants.id;


--
-- TOC entry 270 (class 1259 OID 17767)
-- Name: ticket_attachments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.ticket_attachments (
    id integer NOT NULL,
    ticket_id integer,
    message_id integer,
    file_name character varying(255) NOT NULL,
    file_url character varying(500) NOT NULL,
    file_size integer,
    file_type character varying(100),
    uploaded_by integer,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.ticket_attachments OWNER TO postgres;

--
-- TOC entry 269 (class 1259 OID 17766)
-- Name: ticket_attachments_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.ticket_attachments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.ticket_attachments_id_seq OWNER TO postgres;

--
-- TOC entry 6862 (class 0 OID 0)
-- Dependencies: 269
-- Name: ticket_attachments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.ticket_attachments_id_seq OWNED BY public.ticket_attachments.id;


--
-- TOC entry 266 (class 1259 OID 17718)
-- Name: ticket_messages; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.ticket_messages (
    id integer NOT NULL,
    ticket_id integer,
    sender_id integer,
    sender_type character varying(20),
    sender_name character varying(255),
    sender_email character varying(255),
    message text NOT NULL,
    is_internal boolean,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.ticket_messages OWNER TO postgres;

--
-- TOC entry 265 (class 1259 OID 17717)
-- Name: ticket_messages_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.ticket_messages_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.ticket_messages_id_seq OWNER TO postgres;

--
-- TOC entry 6863 (class 0 OID 0)
-- Dependencies: 265
-- Name: ticket_messages_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.ticket_messages_id_seq OWNED BY public.ticket_messages.id;


--
-- TOC entry 256 (class 1259 OID 17500)
-- Name: tickets; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tickets (
    id integer NOT NULL,
    tenant_id integer,
    uuid uuid NOT NULL,
    subject character varying(500) NOT NULL,
    description text,
    ticket_number character varying(50),
    requester_name character varying(255),
    requester_email character varying(255),
    requester_phone character varying(20),
    requester_id integer,
    status character varying(50),
    priority character varying(20),
    urgency character varying(20),
    category character varying(100),
    assigned_to integer,
    created_by integer,
    sla_due_at timestamp without time zone,
    sla_breached boolean,
    first_response_at timestamp without time zone,
    resolved_at timestamp without time zone,
    closed_at timestamp without time zone,
    tags json,
    custom_fields json,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    industry_group character varying(100)
);


ALTER TABLE public.tickets OWNER TO postgres;

--
-- TOC entry 255 (class 1259 OID 17499)
-- Name: tickets_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.tickets_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.tickets_id_seq OWNER TO postgres;

--
-- TOC entry 6864 (class 0 OID 0)
-- Dependencies: 255
-- Name: tickets_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.tickets_id_seq OWNED BY public.tickets.id;


--
-- TOC entry 220 (class 1259 OID 16411)
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id integer NOT NULL,
    full_name character varying(200) NOT NULL,
    email character varying(255) NOT NULL,
    password_hash character varying(255) NOT NULL,
    role character varying(50),
    status character varying(20),
    tenant_id integer,
    reset_token character varying(255),
    reset_token_expires timestamp with time zone,
    last_login timestamp with time zone,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone,
    email_verified boolean DEFAULT false,
    failed_login_attempts integer DEFAULT 0,
    locked_until timestamp without time zone,
    invited_by integer,
    invite_accepted_at timestamp without time zone,
    last_password_change timestamp without time zone,
    phone character varying(20),
    avatar_url character varying(500),
    department character varying(100),
    designation character varying(100),
    refresh_token character varying(64),
    refresh_token_expires timestamp with time zone,
    is_active boolean DEFAULT true NOT NULL,
    must_change_password boolean DEFAULT false NOT NULL,
    manager_id integer
);


ALTER TABLE public.users OWNER TO postgres;

--
-- TOC entry 219 (class 1259 OID 16410)
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO postgres;

--
-- TOC entry 6865 (class 0 OID 0)
-- Dependencies: 219
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- TOC entry 385 (class 1259 OID 20622)
-- Name: verification_checks; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.verification_checks (
    id integer NOT NULL,
    tenant_id integer NOT NULL,
    user_id integer NOT NULL,
    check_type character varying(30) NOT NULL,
    reference_type character varying(50),
    reference_id integer,
    input_masked character varying(255),
    status character varying(20) NOT NULL,
    result jsonb,
    error_message text,
    cost numeric(10,2),
    wallet_txn_id integer,
    provider character varying(50),
    provider_ref character varying(255),
    created_at timestamp with time zone DEFAULT now(),
    completed_at timestamp with time zone
);


ALTER TABLE public.verification_checks OWNER TO postgres;

--
-- TOC entry 384 (class 1259 OID 20621)
-- Name: verification_checks_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.verification_checks_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.verification_checks_id_seq OWNER TO postgres;

--
-- TOC entry 6866 (class 0 OID 0)
-- Dependencies: 384
-- Name: verification_checks_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.verification_checks_id_seq OWNED BY public.verification_checks.id;


--
-- TOC entry 294 (class 1259 OID 18658)
-- Name: verifications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.verifications (
    id uuid NOT NULL,
    record_id uuid,
    kind character varying(50) NOT NULL,
    status character varying(50),
    provider character varying(100),
    score integer,
    identifier_masked character varying(255),
    subject_name character varying(255),
    error text,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.verifications OWNER TO postgres;

--
-- TOC entry 381 (class 1259 OID 20577)
-- Name: wallet_transactions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.wallet_transactions (
    id integer NOT NULL,
    tenant_id integer,
    from_user_id integer,
    to_user_id integer NOT NULL,
    amount numeric(14,2) NOT NULL,
    transaction_type character varying(30) NOT NULL,
    balance_after numeric(14,2) NOT NULL,
    reference_type character varying(50),
    reference_id integer,
    notes text,
    created_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.wallet_transactions OWNER TO postgres;

--
-- TOC entry 380 (class 1259 OID 20576)
-- Name: wallet_transactions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.wallet_transactions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.wallet_transactions_id_seq OWNER TO postgres;

--
-- TOC entry 6867 (class 0 OID 0)
-- Dependencies: 380
-- Name: wallet_transactions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.wallet_transactions_id_seq OWNED BY public.wallet_transactions.id;


--
-- TOC entry 379 (class 1259 OID 20549)
-- Name: wallets; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.wallets (
    id integer NOT NULL,
    user_id integer NOT NULL,
    tenant_id integer,
    balance numeric(14,2) NOT NULL,
    allocated numeric(14,2) NOT NULL,
    spent numeric(14,2) NOT NULL,
    currency character varying(10) NOT NULL,
    is_active integer,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.wallets OWNER TO postgres;

--
-- TOC entry 378 (class 1259 OID 20548)
-- Name: wallets_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.wallets_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.wallets_id_seq OWNER TO postgres;

--
-- TOC entry 6868 (class 0 OID 0)
-- Dependencies: 378
-- Name: wallets_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.wallets_id_seq OWNED BY public.wallets.id;


--
-- TOC entry 228 (class 1259 OID 16677)
-- Name: webhook_events; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.webhook_events (
    id integer NOT NULL,
    tenant_id integer,
    event_id character varying(255),
    webhook_id character varying(255),
    payload jsonb,
    status character varying(50) DEFAULT 'pending'::character varying,
    attempts integer DEFAULT 0,
    max_attempts integer DEFAULT 5,
    next_retry_at timestamp without time zone,
    last_error text,
    response_status integer,
    response_body text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.webhook_events OWNER TO postgres;

--
-- TOC entry 227 (class 1259 OID 16676)
-- Name: webhook_events_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.webhook_events_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.webhook_events_id_seq OWNER TO postgres;

--
-- TOC entry 6869 (class 0 OID 0)
-- Dependencies: 227
-- Name: webhook_events_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.webhook_events_id_seq OWNED BY public.webhook_events.id;


--
-- TOC entry 226 (class 1259 OID 16656)
-- Name: webhook_retry_settings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.webhook_retry_settings (
    id integer NOT NULL,
    tenant_id integer,
    max_attempts integer DEFAULT 5,
    base_delay_minutes integer DEFAULT 1,
    backoff_factor integer DEFAULT 3,
    enabled boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.webhook_retry_settings OWNER TO postgres;

--
-- TOC entry 225 (class 1259 OID 16655)
-- Name: webhook_retry_settings_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.webhook_retry_settings_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.webhook_retry_settings_id_seq OWNER TO postgres;

--
-- TOC entry 6870 (class 0 OID 0)
-- Dependencies: 225
-- Name: webhook_retry_settings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.webhook_retry_settings_id_seq OWNED BY public.webhook_retry_settings.id;


--
-- TOC entry 309 (class 1259 OID 19003)
-- Name: workspace_template_library; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.workspace_template_library (
    id uuid NOT NULL,
    slug character varying(80) NOT NULL,
    definition jsonb NOT NULL,
    status character varying(20) NOT NULL,
    version integer NOT NULL,
    based_on character varying(80),
    published_at timestamp without time zone,
    created_by integer,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.workspace_template_library OWNER TO postgres;

--
-- TOC entry 5368 (class 2604 OID 17327)
-- Name: audit_logs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_logs ALTER COLUMN id SET DEFAULT nextval('public.audit_logs_id_seq'::regclass);


--
-- TOC entry 5360 (class 2604 OID 17251)
-- Name: automation_logs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.automation_logs ALTER COLUMN id SET DEFAULT nextval('public.automation_logs_id_seq'::regclass);


--
-- TOC entry 5362 (class 2604 OID 17276)
-- Name: automation_rule_settings id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.automation_rule_settings ALTER COLUMN id SET DEFAULT nextval('public.automation_rule_settings_id_seq'::regclass);


--
-- TOC entry 5351 (class 2604 OID 17217)
-- Name: automation_rules id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.automation_rules ALTER COLUMN id SET DEFAULT nextval('public.automation_rules_id_seq'::regclass);


--
-- TOC entry 5426 (class 2604 OID 18534)
-- Name: bank_accounts id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bank_accounts ALTER COLUMN id SET DEFAULT nextval('public.bank_accounts_id_seq'::regclass);


--
-- TOC entry 5474 (class 2604 OID 19430)
-- Name: brand_accounts id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.brand_accounts ALTER COLUMN id SET DEFAULT nextval('public.brand_accounts_id_seq'::regclass);


--
-- TOC entry 5480 (class 2604 OID 19495)
-- Name: brand_campaigns id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.brand_campaigns ALTER COLUMN id SET DEFAULT nextval('public.brand_campaigns_id_seq'::regclass);


--
-- TOC entry 5486 (class 2604 OID 19560)
-- Name: brand_deals id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.brand_deals ALTER COLUMN id SET DEFAULT nextval('public.brand_deals_id_seq'::regclass);


--
-- TOC entry 5391 (class 2604 OID 17637)
-- Name: calendar_events id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.calendar_events ALTER COLUMN id SET DEFAULT nextval('public.calendar_events_id_seq'::regclass);


--
-- TOC entry 5483 (class 2604 OID 19527)
-- Name: campaign_applications id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.campaign_applications ALTER COLUMN id SET DEFAULT nextval('public.campaign_applications_id_seq'::regclass);


--
-- TOC entry 5423 (class 2604 OID 18492)
-- Name: cashflow_entries id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cashflow_entries ALTER COLUMN id SET DEFAULT nextval('public.cashflow_entries_id_seq'::regclass);


--
-- TOC entry 5548 (class 2604 OID 20449)
-- Name: client_portal_access id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.client_portal_access ALTER COLUMN id SET DEFAULT nextval('public.client_portal_access_id_seq'::regclass);


--
-- TOC entry 5373 (class 2604 OID 17390)
-- Name: companies id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.companies ALTER COLUMN id SET DEFAULT nextval('public.companies_id_seq'::regclass);


--
-- TOC entry 5376 (class 2604 OID 17419)
-- Name: contacts id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.contacts ALTER COLUMN id SET DEFAULT nextval('public.contacts_id_seq'::regclass);


--
-- TOC entry 5494 (class 2604 OID 19644)
-- Name: creator_briefs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.creator_briefs ALTER COLUMN id SET DEFAULT nextval('public.creator_briefs_id_seq'::regclass);


--
-- TOC entry 5477 (class 2604 OID 19459)
-- Name: creator_profiles id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.creator_profiles ALTER COLUMN id SET DEFAULT nextval('public.creator_profiles_id_seq'::regclass);


--
-- TOC entry 5471 (class 2604 OID 19107)
-- Name: creators id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.creators ALTER COLUMN id SET DEFAULT nextval('public.creators_id_seq'::regclass);


--
-- TOC entry 5496 (class 2604 OID 19690)
-- Name: deal_comments id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.deal_comments ALTER COLUMN id SET DEFAULT nextval('public.deal_comments_id_seq'::regclass);


--
-- TOC entry 5489 (class 2604 OID 19596)
-- Name: deal_deliverables id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.deal_deliverables ALTER COLUMN id SET DEFAULT nextval('public.deal_deliverables_id_seq'::regclass);


--
-- TOC entry 5492 (class 2604 OID 19619)
-- Name: deal_invoices id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.deal_invoices ALTER COLUMN id SET DEFAULT nextval('public.deal_invoices_id_seq'::regclass);


--
-- TOC entry 5544 (class 2604 OID 20411)
-- Name: deal_stage_history id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.deal_stage_history ALTER COLUMN id SET DEFAULT nextval('public.deal_stage_history_id_seq'::regclass);


--
-- TOC entry 5507 (class 2604 OID 19812)
-- Name: edu_batches id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.edu_batches ALTER COLUMN id SET DEFAULT nextval('public.edu_batches_id_seq'::regclass);


--
-- TOC entry 5501 (class 2604 OID 19754)
-- Name: edu_branches id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.edu_branches ALTER COLUMN id SET DEFAULT nextval('public.edu_branches_id_seq'::regclass);


--
-- TOC entry 5504 (class 2604 OID 19783)
-- Name: edu_courses id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.edu_courses ALTER COLUMN id SET DEFAULT nextval('public.edu_courses_id_seq'::regclass);


--
-- TOC entry 5498 (class 2604 OID 19722)
-- Name: education_setups id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.education_setups ALTER COLUMN id SET DEFAULT nextval('public.education_setups_id_seq'::regclass);


--
-- TOC entry 5341 (class 2604 OID 16845)
-- Name: followup_sequence_steps id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.followup_sequence_steps ALTER COLUMN id SET DEFAULT nextval('public.followup_sequence_steps_id_seq'::regclass);


--
-- TOC entry 5336 (class 2604 OID 16819)
-- Name: followup_sequences id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.followup_sequences ALTER COLUMN id SET DEFAULT nextval('public.followup_sequences_id_seq'::regclass);


--
-- TOC entry 5344 (class 2604 OID 16866)
-- Name: followup_tasks id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.followup_tasks ALTER COLUMN id SET DEFAULT nextval('public.followup_tasks_id_seq'::regclass);


--
-- TOC entry 5407 (class 2604 OID 17870)
-- Name: industries id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.industries ALTER COLUMN id SET DEFAULT nextval('public.industries_id_seq'::regclass);


--
-- TOC entry 5550 (class 2604 OID 20475)
-- Name: industry_workspaces id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.industry_workspaces ALTER COLUMN id SET DEFAULT nextval('public.industry_workspaces_id_seq'::regclass);


--
-- TOC entry 5546 (class 2604 OID 20430)
-- Name: invoices id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.invoices ALTER COLUMN id SET DEFAULT nextval('public.invoices_id_seq'::regclass);


--
-- TOC entry 5415 (class 2604 OID 17934)
-- Name: it_projects id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.it_projects ALTER COLUMN id SET DEFAULT nextval('public.it_projects_id_seq'::regclass);


--
-- TOC entry 5553 (class 2604 OID 20503)
-- Name: it_proposals id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.it_proposals ALTER COLUMN id SET DEFAULT nextval('public.it_proposals_id_seq'::regclass);


--
-- TOC entry 5418 (class 2604 OID 17983)
-- Name: it_tickets id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.it_tickets ALTER COLUMN id SET DEFAULT nextval('public.it_tickets_id_seq'::regclass);


--
-- TOC entry 5405 (class 2604 OID 17837)
-- Name: landing_events id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.landing_events ALTER COLUMN id SET DEFAULT nextval('public.landing_events_id_seq'::regclass);


--
-- TOC entry 5349 (class 2604 OID 16915)
-- Name: lead_responses id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lead_responses ALTER COLUMN id SET DEFAULT nextval('public.lead_responses_id_seq'::regclass);


--
-- TOC entry 5379 (class 2604 OID 17453)
-- Name: leads id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leads ALTER COLUMN id SET DEFAULT nextval('public.leads_id_seq'::regclass);


--
-- TOC entry 5394 (class 2604 OID 17676)
-- Name: meetings id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.meetings ALTER COLUMN id SET DEFAULT nextval('public.meetings_id_seq'::regclass);


--
-- TOC entry 5403 (class 2604 OID 17801)
-- Name: notifications id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications ALTER COLUMN id SET DEFAULT nextval('public.notifications_id_seq'::regclass);


--
-- TOC entry 5428 (class 2604 OID 18552)
-- Name: payment_entries id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payment_entries ALTER COLUMN id SET DEFAULT nextval('public.payment_entries_id_seq'::regclass);


--
-- TOC entry 5466 (class 2604 OID 19029)
-- Name: payout_accounts id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payout_accounts ALTER COLUMN id SET DEFAULT nextval('public.payout_accounts_id_seq'::regclass);


--
-- TOC entry 5469 (class 2604 OID 19070)
-- Name: payout_transfers id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payout_transfers ALTER COLUMN id SET DEFAULT nextval('public.payout_transfers_id_seq'::regclass);


--
-- TOC entry 5370 (class 2604 OID 17364)
-- Name: proposal_templates id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.proposal_templates ALTER COLUMN id SET DEFAULT nextval('public.proposal_templates_id_seq'::regclass);


--
-- TOC entry 5385 (class 2604 OID 17544)
-- Name: proposals id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.proposals ALTER COLUMN id SET DEFAULT nextval('public.proposals_id_seq'::regclass);


--
-- TOC entry 5522 (class 2604 OID 19972)
-- Name: re_assignment_rules id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_assignment_rules ALTER COLUMN id SET DEFAULT nextval('public.re_assignment_rules_id_seq'::regclass);


--
-- TOC entry 5519 (class 2604 OID 19943)
-- Name: re_channel_partners id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_channel_partners ALTER COLUMN id SET DEFAULT nextval('public.re_channel_partners_id_seq'::regclass);


--
-- TOC entry 5513 (class 2604 OID 19883)
-- Name: re_clients id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_clients ALTER COLUMN id SET DEFAULT nextval('public.re_clients_id_seq'::regclass);


--
-- TOC entry 5539 (class 2604 OID 20249)
-- Name: re_commissions id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_commissions ALTER COLUMN id SET DEFAULT nextval('public.re_commissions_id_seq'::regclass);


--
-- TOC entry 5516 (class 2604 OID 19915)
-- Name: re_deals id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_deals ALTER COLUMN id SET DEFAULT nextval('public.re_deals_id_seq'::regclass);


--
-- TOC entry 5532 (class 2604 OID 20129)
-- Name: re_documents id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_documents ALTER COLUMN id SET DEFAULT nextval('public.re_documents_id_seq'::regclass);


--
-- TOC entry 5527 (class 2604 OID 20048)
-- Name: re_followups id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_followups ALTER COLUMN id SET DEFAULT nextval('public.re_followups_id_seq'::regclass);


--
-- TOC entry 5536 (class 2604 OID 20210)
-- Name: re_loans id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_loans ALTER COLUMN id SET DEFAULT nextval('public.re_loans_id_seq'::regclass);


--
-- TOC entry 5534 (class 2604 OID 20171)
-- Name: re_negotiations id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_negotiations ALTER COLUMN id SET DEFAULT nextval('public.re_negotiations_id_seq'::regclass);


--
-- TOC entry 5529 (class 2604 OID 20084)
-- Name: re_payment_schedule id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_payment_schedule ALTER COLUMN id SET DEFAULT nextval('public.re_payment_schedule_id_seq'::regclass);


--
-- TOC entry 5510 (class 2604 OID 19851)
-- Name: re_projects id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_projects ALTER COLUMN id SET DEFAULT nextval('public.re_projects_id_seq'::regclass);


--
-- TOC entry 5524 (class 2604 OID 20005)
-- Name: re_properties id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_properties ALTER COLUMN id SET DEFAULT nextval('public.re_properties_id_seq'::regclass);


--
-- TOC entry 5541 (class 2604 OID 20290)
-- Name: re_site_visits id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_site_visits ALTER COLUMN id SET DEFAULT nextval('public.re_site_visits_id_seq'::regclass);


--
-- TOC entry 5421 (class 2604 OID 18036)
-- Name: role_change_history id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.role_change_history ALTER COLUMN id SET DEFAULT nextval('public.role_change_history_id_seq'::regclass);


--
-- TOC entry 5313 (class 2604 OID 16527)
-- Name: roles id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.roles ALTER COLUMN id SET DEFAULT nextval('public.roles_id_seq'::regclass);


--
-- TOC entry 5561 (class 2604 OID 20616)
-- Name: system_settings id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.system_settings ALTER COLUMN id SET DEFAULT nextval('public.system_settings_id_seq'::regclass);


--
-- TOC entry 5399 (class 2604 OID 17745)
-- Name: task_attachments id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.task_attachments ALTER COLUMN id SET DEFAULT nextval('public.task_attachments_id_seq'::regclass);


--
-- TOC entry 5388 (class 2604 OID 17587)
-- Name: tasks id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tasks ALTER COLUMN id SET DEFAULT nextval('public.tasks_id_seq'::regclass);


--
-- TOC entry 5411 (class 2604 OID 17887)
-- Name: tenant_industries id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenant_industries ALTER COLUMN id SET DEFAULT nextval('public.tenant_industries_id_seq'::regclass);


--
-- TOC entry 5330 (class 2604 OID 16798)
-- Name: tenant_stages id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenant_stages ALTER COLUMN id SET DEFAULT nextval('public.tenant_stages_id_seq'::regclass);


--
-- TOC entry 5303 (class 2604 OID 16509)
-- Name: tenants id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenants ALTER COLUMN id SET DEFAULT nextval('public.tenants_id_seq'::regclass);


--
-- TOC entry 5401 (class 2604 OID 17770)
-- Name: ticket_attachments id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ticket_attachments ALTER COLUMN id SET DEFAULT nextval('public.ticket_attachments_id_seq'::regclass);


--
-- TOC entry 5397 (class 2604 OID 17721)
-- Name: ticket_messages id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ticket_messages ALTER COLUMN id SET DEFAULT nextval('public.ticket_messages_id_seq'::regclass);


--
-- TOC entry 5382 (class 2604 OID 17503)
-- Name: tickets id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tickets ALTER COLUMN id SET DEFAULT nextval('public.tickets_id_seq'::regclass);


--
-- TOC entry 5297 (class 2604 OID 16414)
-- Name: users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- TOC entry 5563 (class 2604 OID 20625)
-- Name: verification_checks id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.verification_checks ALTER COLUMN id SET DEFAULT nextval('public.verification_checks_id_seq'::regclass);


--
-- TOC entry 5559 (class 2604 OID 20580)
-- Name: wallet_transactions id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wallet_transactions ALTER COLUMN id SET DEFAULT nextval('public.wallet_transactions_id_seq'::regclass);


--
-- TOC entry 5556 (class 2604 OID 20552)
-- Name: wallets id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wallets ALTER COLUMN id SET DEFAULT nextval('public.wallets_id_seq'::regclass);


--
-- TOC entry 5324 (class 2604 OID 16680)
-- Name: webhook_events id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.webhook_events ALTER COLUMN id SET DEFAULT nextval('public.webhook_events_id_seq'::regclass);


--
-- TOC entry 5317 (class 2604 OID 16659)
-- Name: webhook_retry_settings id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.webhook_retry_settings ALTER COLUMN id SET DEFAULT nextval('public.webhook_retry_settings_id_seq'::regclass);


--
-- TOC entry 6704 (class 0 OID 18741)
-- Dependencies: 298
-- Data for Name: affiliate_payout_requests; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.affiliate_payout_requests (id, tenant_id, affiliate_id, referral_code, amount, status, notes, created_at, method, reference, decision_reason, processed_by, processed_at, approved_at, paid_at, updated_at) FROM stdin;
\.


--
-- TOC entry 6706 (class 0 OID 18823)
-- Dependencies: 300
-- Data for Name: affiliate_settings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.affiliate_settings (id, tenant_id, default_commission_pct, cookie_days, payout_terms, created_at, updated_at) FROM stdin;
default	\N	25.00	60	Standard 30-day payout	2026-10-06 13:33:11.522722	2026-10-06 13:33:11.522722
\.


--
-- TOC entry 6702 (class 0 OID 18696)
-- Dependencies: 296
-- Data for Name: affiliates; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.affiliates (id, tenant_id, name, email, company, audience, status, commission_pct, referral_code, notes, approved_at, created_at) FROM stdin;
\.


--
-- TOC entry 6652 (class 0 OID 17324)
-- Dependencies: 246
-- Data for Name: audit_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.audit_logs (id, tenant_id, user_id, user_name, table_name, row_id, action, description, changes, ip_address, user_agent, created_at) FROM stdin;
1	1	2	Yash Gaur	leads	3d852d84-c233-4072-b158-5d3b63b10ce0	created	Created leads	null	192.168.1.79	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	2026-10-01 11:22:47.581443+05:30
2	1	2	Yash Gaur	companies	8300f469-0a2e-40ec-b7fb-29043307003c	created	Created companies	null	192.168.1.79	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	2026-10-01 11:22:47.880148+05:30
3	1	2	Yash Gaur	contacts	79966c0e-ba09-439f-838f-d28fa83503b5	created	Created contacts	null	192.168.1.79	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	2026-10-01 11:22:48.204181+05:30
4	1	2	Yash Gaur	tasks	0819ff9f-47f9-42bf-b210-c87fdfea7244	created	Created tasks	null	192.168.1.79	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	2026-10-01 11:45:50.599198+05:30
5	1	2	Yash Gaur	leads	653be317-7acd-4e2a-a348-df126ba9606d	updated	Updated leads — changed: status, custom_fields	{"status": {"after": "qualified", "before": "new"}, "custom_fields": {"after": "{'source_campaign': 'summer2026', 'company': 'TechNova Pvt Ltd', 'designation': 'CTO', 'industry': 'IT Services', 'city': 'Bangalore', 'country': 'India'}", "before": "{'source_campaign': 'summer2026'}"}}	192.168.1.79	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	2026-10-01 12:00:29.734938+05:30
6	1	2	Yash Gaur	companies	24aea8a7-ce7f-4f02-81be-14b09ac0368b	created	Created companies	null	192.168.1.79	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	2026-10-01 12:00:30.005085+05:30
7	1	2	Yash Gaur	contacts	0b6712c1-3d64-4fa0-95d0-82dd4ff3558b	created	Created contacts	null	192.168.1.79	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	2026-10-01 12:00:30.323128+05:30
8	1	2	Yash Gaur	proposals	8da6bb61-9930-4cf3-8f48-b252281c85f1	created	Created proposals	null	192.168.1.79	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	2026-10-01 12:36:11.134416+05:30
9	1	2	Yash Gaur	leads	653be317-7acd-4e2a-a348-df126ba9606d	updated	Updated leads — changed: email	{"email": {"after": "sizzling2025@gmail.com", "before": "priya.sharma@technova.in"}}	192.168.1.79	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	2026-10-01 12:39:22.772891+05:30
10	1	2	Yash Gaur	contacts	9449f48e-5178-46af-b62e-eb56a1113deb	created	Created contacts	null	192.168.1.79	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	2026-10-01 12:39:26.476243+05:30
11	1	2	Yash Gaur	proposals	8da6bb61-9930-4cf3-8f48-b252281c85f1	updated	Updated proposals — changed: status	{"status": {"after": "sent", "before": "draft"}}	192.168.1.79	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	2026-10-01 12:39:51.632843+05:30
12	1	2	Yash Gaur	proposals	57cb5adb-202f-4a35-a1f9-4e3dafbc1b29	created	Created proposals	null	192.168.1.79	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	2026-10-01 13:11:18.391635+05:30
13	1	2	Yash Gaur	proposals	57cb5adb-202f-4a35-a1f9-4e3dafbc1b29	updated	Updated proposals — changed: status	{"status": {"after": "sent", "before": "draft"}}	192.168.1.79	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	2026-10-01 13:16:19.045301+05:30
14	1	2	Yash Gaur	proposals	57cb5adb-202f-4a35-a1f9-4e3dafbc1b29	updated	Updated proposals — changed: status	{"status": {"after": "accepted", "before": "sent"}}	192.168.1.79	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	2026-10-01 13:19:44.053457+05:30
15	1	2	Yash Gaur	proposals	57cb5adb-202f-4a35-a1f9-4e3dafbc1b29	updated	Updated proposals — changed: approval_status	{"approval_status": {"after": "approved", "before": "pending"}}	192.168.1.79	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	2026-10-01 13:20:35.889066+05:30
16	1	2	Yash Gaur	proposals	8da6bb61-9930-4cf3-8f48-b252281c85f1	updated	Updated proposals — changed: approval_status	{"approval_status": {"after": "approved", "before": "pending"}}	192.168.1.79	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	2026-10-01 13:24:53.445157+05:30
17	1	2	Yash Gaur	proposals	8da6bb61-9930-4cf3-8f48-b252281c85f1	updated	Updated proposals — changed: status	{"status": {"after": "accepted", "before": "sent"}}	192.168.1.79	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	2026-10-01 13:24:55.35453+05:30
18	1	2	Yash Gaur	leads	4f87b251-8db8-4bd7-9823-dbaa874f1518	updated	Updated leads — changed: status	{"status": {"after": "qualified", "before": "new"}}	192.168.1.79	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	2026-10-01 13:25:35.935034+05:30
19	1	2	Yash Gaur	proposals	c45eebcd-85d7-4b3b-9f95-8bc219db9749	created	Created proposals	null	192.168.1.79	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	2026-10-01 13:26:00.604581+05:30
20	1	2	Yash Gaur	proposals	c45eebcd-85d7-4b3b-9f95-8bc219db9749	updated	Updated proposals — changed: status	{"status": {"after": "sent", "before": "draft"}}	192.168.1.79	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	2026-10-01 13:26:05.371545+05:30
21	1	2	Yash Gaur	proposals	c45eebcd-85d7-4b3b-9f95-8bc219db9749	updated	Updated proposals — changed: approval_status	{"approval_status": {"after": "approved", "before": "pending"}}	192.168.1.79	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	2026-10-01 13:26:14.192965+05:30
22	1	2	Yash Gaur	proposals	c45eebcd-85d7-4b3b-9f95-8bc219db9749	updated	Updated proposals — changed: status	{"status": {"after": "accepted", "before": "sent"}}	192.168.1.79	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	2026-10-01 13:26:15.570053+05:30
23	1	1	DigiCRM	leads	a6d9feca-36d7-4a95-a3f2-9892e21a3b8a	updated	Updated leads — changed: status	{"status": {"after": "contacted", "before": "new"}}	192.168.1.79	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	2026-10-05 11:48:51.483837+05:30
24	1	1	DigiCRM	leads	48facb1a-a2b0-4b67-a621-37393e5fc700	updated	Updated leads — changed: status	{"status": {"after": "contacted", "before": "new"}}	192.168.1.79	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36	2026-10-05 11:48:53.759839+05:30
\.


--
-- TOC entry 6648 (class 0 OID 17248)
-- Dependencies: 242
-- Data for Name: automation_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.automation_logs (id, tenant_id, rule_id, entity_type, entity_id, action_taken, result, error_message, executed_at) FROM stdin;
\.


--
-- TOC entry 6650 (class 0 OID 17273)
-- Dependencies: 244
-- Data for Name: automation_rule_settings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.automation_rule_settings (id, tenant_id, rule_key, name, description, trigger_text, action_text, rule_type, trigger_event, trigger_condition, action_type, action_config, is_active, created_at, updated_at) FROM stdin;
1	1	auto_assign_leads	Auto-assign new leads	New leads are automatically assigned to the next available sales rep	New lead created	Assign to round-robin sales rep	event	lead_created	{}	assign	{"method": "round_robin"}	t	2026-10-01 11:57:14.839801	2026-10-01 11:57:14.839801
2	1	followup_reminder	Follow-up reminder	Create a follow-up task if a lead has not been touched for 3 days	Lead untouched for 3 days	Create task for owner	time	untouched_leads	{}	notify	{"days": 3, "create_task": true}	t	2026-10-01 11:57:14.839801	2026-10-01 11:57:14.839801
3	1	deal_won_notification	Deal won notification	Notify the sales manager when a lead is moved to Won	Lead moved to Won	Notify sales manager	event	proposal_accepted	{}	move_stage	{"target_stage": "won"}	t	2026-10-01 11:57:14.839801	2026-10-01 11:57:14.839801
4	1	cold_lead_nurture	Cold lead nurture	Send a drip email sequence to cold leads after 7 days	Lead in New Status > 7 days	Send drip email sequence	time	cold_leads	{}	notify	{"days": 7, "send_drip": true}	f	2026-10-01 11:57:14.839801	2026-10-01 11:57:14.839801
5	1	proposal_followup	Proposal follow-up	Create a call task 2 days after a proposal is sent	Proposal sent + 2 days	Create call task	time	proposal_sent	{}	notify	{"days": 2, "create_task": true}	t	2026-10-01 11:57:14.839801	2026-10-01 11:57:14.839801
6	2	auto_assign_leads	Auto-assign new leads	New leads are automatically assigned to the next available sales rep	New lead created	Assign to round-robin sales rep	event	lead_created	{}	assign	{"method": "round_robin"}	t	2026-10-05 12:03:33.990771	2026-10-05 12:03:33.990771
7	2	followup_reminder	Follow-up reminder	Create a follow-up task if a lead has not been touched for 3 days	Lead untouched for 3 days	Create task for owner	time	untouched_leads	{}	notify	{"days": 3, "create_task": true}	t	2026-10-05 12:03:33.990771	2026-10-05 12:03:33.990771
8	2	deal_won_notification	Deal won notification	Notify the sales manager when a lead is moved to Won	Lead moved to Won	Notify sales manager	event	proposal_accepted	{}	move_stage	{"target_stage": "won"}	t	2026-10-05 12:03:33.990771	2026-10-05 12:03:33.990771
9	2	cold_lead_nurture	Cold lead nurture	Send a drip email sequence to cold leads after 7 days	Lead in New Status > 7 days	Send drip email sequence	time	cold_leads	{}	notify	{"days": 7, "send_drip": true}	f	2026-10-05 12:03:33.990771	2026-10-05 12:03:33.990771
10	2	proposal_followup	Proposal follow-up	Create a call task 2 days after a proposal is sent	Proposal sent + 2 days	Create call task	time	proposal_sent	{}	notify	{"days": 2, "create_task": true}	t	2026-10-05 12:03:33.990771	2026-10-05 12:03:33.990771
\.


--
-- TOC entry 6646 (class 0 OID 17214)
-- Dependencies: 240
-- Data for Name: automation_rules; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.automation_rules (id, tenant_id, name, description, rule_type, trigger_event, trigger_schedule, trigger_condition, entity_type, action_type, action_config, is_active, priority, last_run_at, run_count, created_by, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 6694 (class 0 OID 18531)
-- Dependencies: 288
-- Data for Name: bank_accounts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.bank_accounts (id, tenant_id, name, account_number, ifsc, opening_balance, is_active, created_at) FROM stdin;
\.


--
-- TOC entry 6723 (class 0 OID 19427)
-- Dependencies: 317
-- Data for Name: brand_accounts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.brand_accounts (id, tenant_id, user_id, uuid, company, contact_name, website, category, created_at, updated_at) FROM stdin;
1	1	2	2450523d-e092-41d8-ac0b-f46e065b2681	TechStore	Yash	techstore.in	tech	2026-10-08 12:36:11.083839	2026-10-08 12:36:11.083839
\.


--
-- TOC entry 6727 (class 0 OID 19492)
-- Dependencies: 321
-- Data for Name: brand_campaigns; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.brand_campaigns (id, tenant_id, brand_user_id, uuid, title, brief, budget, platform, category, min_followers, deadline, status, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 6731 (class 0 OID 19557)
-- Dependencies: 325
-- Data for Name: brand_deals; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.brand_deals (id, tenant_id, brand_user_id, creator_id, uuid, campaign, platform, value, stage, start_date, end_date, objective, usage_rights, exclusivity, approved, total, pending, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 6668 (class 0 OID 17634)
-- Dependencies: 262
-- Data for Name: calendar_events; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.calendar_events (id, tenant_id, uuid, title, description, event_type, start_time, end_time, all_day, location, meeting_link, attendees, created_by, lead_id, contact_id, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 6729 (class 0 OID 19524)
-- Dependencies: 323
-- Data for Name: campaign_applications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.campaign_applications (id, uuid, campaign_id, creator_id, pitch, quote, status, deal_id, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 6692 (class 0 OID 18489)
-- Dependencies: 286
-- Data for Name: cashflow_entries; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.cashflow_entries (id, uuid, tenant_id, type, item, description, party_name, party_email, party_phone, party_id, amount, paid_amount, currency, due_date, paid_at, status, notes, created_by, assigned_to, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 6779 (class 0 OID 20446)
-- Dependencies: 373
-- Data for Name: client_portal_access; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.client_portal_access (id, tenant_id, deal_id, client_email, contract_type, title, notes, link, file_path, kind, status, created_by, created_at) FROM stdin;
\.


--
-- TOC entry 6713 (class 0 OID 18978)
-- Dependencies: 307
-- Data for Name: cms_campaigns; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.cms_campaigns (id, slug, headline, subhead, cta_label, cta_url, hero_image, benefits, active, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 6711 (class 0 OID 18954)
-- Dependencies: 305
-- Data for Name: cms_home_slides; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.cms_home_slides (id, headline, subhead, cta_label, cta_url, image_url, sort_order, active, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 6712 (class 0 OID 18965)
-- Dependencies: 306
-- Data for Name: cms_menu_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.cms_menu_items (id, location, label, url, group_label, sort_order, active, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 6709 (class 0 OID 18917)
-- Dependencies: 303
-- Data for Name: cms_pages; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.cms_pages (id, slug, title, content, published, seo_title, seo_description, og_image, created_by, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 6710 (class 0 OID 18935)
-- Dependencies: 304
-- Data for Name: cms_posts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.cms_posts (id, slug, title, excerpt, body, cover_image, og_image, seo_title, seo_description, tags, status, published_at, reading_minutes, created_by, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 6714 (class 0 OID 18992)
-- Dependencies: 308
-- Data for Name: cms_seo_settings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.cms_seo_settings (id, site_name, default_title, default_description, default_og_image, twitter_handle, ga_id, gtm_id, meta_pixel_id, robots_default, created_at, updated_at) FROM stdin;
global	DigiCRM AI	DigiCRM AI — The AI-native CRM	Multi-tenant AI-powered sales CRM.	\N	\N	\N	\N	\N	index,follow	2026-10-07 15:24:27.197128	2026-10-07 15:24:27.197128
\.


--
-- TOC entry 6656 (class 0 OID 17387)
-- Dependencies: 250
-- Data for Name: companies; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.companies (id, tenant_id, uuid, name, industry, location, employees, revenue, website, phone, email, notes, logo_url, owner_id, tags, status, created_at, updated_at, industry_group) FROM stdin;
1	1	8300f469-0a2e-40ec-b7fb-29043307003c	EduRain	\N	Mainpuri, India	0	0.00	\N	\N	\N	Interested	\N	\N	[]	active	2026-10-01 11:22:47.880148	2026-10-01 11:22:47.880148	\N
2	1	24aea8a7-ce7f-4f02-81be-14b09ac0368b	TechNova Pvt Ltd	IT Services	Bangalore, India	0	0.00	\N	\N	\N	Looking for API integration	\N	\N	[]	active	2026-10-01 12:00:30.005085	2026-10-01 12:00:30.005085	\N
3	2	96a47f4f-22ac-449e-8e21-ac5c9e710615	property	Real Estate CRM	Noida, India	0	0.00	string	\N	\N	\N	\N	\N	[]	active	2026-10-05 12:56:55.413989	2026-10-05 12:56:55.413989	\N
\.


--
-- TOC entry 6658 (class 0 OID 17416)
-- Dependencies: 252
-- Data for Name: contacts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.contacts (id, tenant_id, uuid, first_name, last_name, designation, email, phone, company_id, notes, linkedin_url, avatar_url, owner_id, tags, status, created_at, updated_at, industry_group) FROM stdin;
1	1	79966c0e-ba09-439f-838f-d28fa83503b5	Jane	Doe	Trainee	jane@gmail.com	9193265678	1	Interested	\N	\N	\N	[]	active	2026-10-01 11:22:48.204181	2026-10-01 11:22:48.204181	\N
2	1	0b6712c1-3d64-4fa0-95d0-82dd4ff3558b	Priya	Sharma	CTO	priya.sharma@technova.in	+91-9876543210	2	Looking for API integration	\N	\N	\N	[]	active	2026-10-01 12:00:30.323128	2026-10-01 12:00:30.323128	\N
3	1	9449f48e-5178-46af-b62e-eb56a1113deb	Priya	Sharma	CTO	sizzling2025@gmail.com	+91-9876543210	2	Looking for API integration	\N	\N	\N	[]	active	2026-10-01 12:39:26.476243	2026-10-01 12:39:26.476243	\N
4	2	766d1976-10df-4aaf-9c59-101104ad30d3	XYZ	\N	Manager	xyz@gmail.com	7459270933	3	\N	\N	\N	\N	[]	active	2026-10-05 12:56:55.413989	2026-10-05 12:56:55.413989	\N
\.


--
-- TOC entry 6737 (class 0 OID 19641)
-- Dependencies: 331
-- Data for Name: creator_briefs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.creator_briefs (id, tenant_id, brand_user_id, uuid, creator_id, campaign_id, campaign_name, budget, platform, deadline, brief, deal_id, status, created_at) FROM stdin;
\.


--
-- TOC entry 6725 (class 0 OID 19456)
-- Dependencies: 319
-- Data for Name: creator_profiles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.creator_profiles (id, user_id, tenant_id, uuid, display_name, handle, bio, niche, location, avatar_url, followers, engagement_rate, categories, is_active, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 6721 (class 0 OID 19104)
-- Dependencies: 315
-- Data for Name: creators; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.creators (id, tenant_id, uuid, name, handle, bio, email, phone, followers, engagement, category, platform, city, country, media_kit_url, avatar_url, custom_fields, is_active, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 6739 (class 0 OID 19687)
-- Dependencies: 333
-- Data for Name: deal_comments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.deal_comments (id, deal_id, deliverable_id, uuid, author_role, author_name, body, created_at) FROM stdin;
\.


--
-- TOC entry 6733 (class 0 OID 19593)
-- Dependencies: 327
-- Data for Name: deal_deliverables; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.deal_deliverables (id, deal_id, uuid, content_type, quantity, platform, due_date, status, revision_count, posted_at, caption, script, draft_url, reach, views, engagements, clicks, conversions, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 6735 (class 0 OID 19616)
-- Dependencies: 329
-- Data for Name: deal_invoices; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.deal_invoices (id, deal_id, uuid, number, amount, tax_pct, due_date, status, created_at) FROM stdin;
\.


--
-- TOC entry 6775 (class 0 OID 20408)
-- Dependencies: 369
-- Data for Name: deal_stage_history; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.deal_stage_history (id, tenant_id, deal_id, stage, entered_at, exited_at) FROM stdin;
\.


--
-- TOC entry 6747 (class 0 OID 19809)
-- Dependencies: 341
-- Data for Name: edu_batches; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.edu_batches (id, tenant_id, setup_id, course_id, branch_id, uuid, name, timing, start_date, end_date, capacity, enrolled, is_active, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 6743 (class 0 OID 19751)
-- Dependencies: 337
-- Data for Name: edu_branches; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.edu_branches (id, tenant_id, setup_id, uuid, name, city, address, phone, is_active, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 6745 (class 0 OID 19780)
-- Dependencies: 339
-- Data for Name: edu_courses; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.edu_courses (id, tenant_id, setup_id, uuid, name, mode, duration_months, fee, description, is_active, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 6741 (class 0 OID 19719)
-- Dependencies: 335
-- Data for Name: education_setups; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.education_setups (id, tenant_id, user_id, uuid, business_type, institute_name, city, branches_count, programs, mode, fee_range, notes, template_group, plan, summary, subtype, status, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 6640 (class 0 OID 16842)
-- Dependencies: 234
-- Data for Name: followup_sequence_steps; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.followup_sequence_steps (id, sequence_id, step_order, delay_days, action_type, title, description, template, created_at) FROM stdin;
1	1	1	1	call	first call	\N	\N	2026-10-01 11:30:40.716222
2	1	2	2	whatsapp	message	\N	\N	2026-10-01 11:30:40.716222
3	1	3	3	email	final email	\N	\N	2026-10-01 11:30:40.716222
\.


--
-- TOC entry 6638 (class 0 OID 16816)
-- Dependencies: 232
-- Data for Name: followup_sequences; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.followup_sequences (id, tenant_id, name, description, is_active, total_steps, created_by, created_at, updated_at) FROM stdin;
1	1	testing sequence		t	3	2	2026-10-01 11:30:40.716222	2026-10-01 11:30:40.716222
\.


--
-- TOC entry 6642 (class 0 OID 16863)
-- Dependencies: 236
-- Data for Name: followup_tasks; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.followup_tasks (id, tenant_id, lead_id, sequence_id, step_id, title, description, action_type, status, priority, due_date, completed_at, completed_by, assigned_to, notes, created_at, updated_at) FROM stdin;
1	1	1	1	1	first call	\N	call	in_progress	medium	2026-10-02	\N	\N	2	\N	2026-10-01 11:31:08.627093	2026-10-04 20:06:17.095393
2	1	1	1	2	message	\N	whatsapp	in_progress	medium	2026-10-03	\N	\N	2	\N	2026-10-01 11:31:08.627093	2026-10-04 20:06:17.095393
3	1	1	1	3	final email	\N	email	in_progress	medium	2026-10-04	\N	\N	2	\N	2026-10-01 11:31:08.627093	2026-10-04 20:06:17.095393
\.


--
-- TOC entry 6682 (class 0 OID 17867)
-- Dependencies: 276
-- Data for Name: industries; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.industries (id, key, name, description, icon, price, currency, is_active, is_public, order_index, created_at, updated_at, status, category) FROM stdin;
2	lending_nbfc	Lending / NBFC	Loan management	\N	0.00	INR	t	t	2	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	coming_soon	financial_services
5	wealth_investment	Wealth & Investment	Portfolio management	\N	0.00	INR	t	t	5	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	coming_soon	financial_services
6	broking	Broking	Trading & brokerage	\N	0.00	INR	t	t	6	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	coming_soon	financial_services
7	payments	Payments	Payment gateway CRM	\N	0.00	INR	t	t	7	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	coming_soon	financial_services
8	real_estate	Real Estate	Property sales CRM	\N	0.00	INR	t	t	10	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	available	property
9	construction	Construction	Project & site management	\N	0.00	INR	t	t	11	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	coming_soon	property
10	property_management	Property Management	Tenants & maintenance	\N	0.00	INR	t	t	12	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	coming_soon	property
13	consumer_goods	Consumer Goods	FMCG & consumer CRM	\N	0.00	INR	t	t	22	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	coming_soon	commerce
14	distribution	Distribution	Distributor management	\N	0.00	INR	t	t	23	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	coming_soon	commerce
16	transportation	Transportation	Fleet & rides	\N	0.00	INR	t	t	31	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	coming_soon	mobility
17	automotive	Automotive	Dealers & service	\N	0.00	INR	t	t	32	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	coming_soon	mobility
18	travel_hospitality	Travel & Hospitality	Bookings & guests	\N	0.00	INR	t	t	33	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	coming_soon	mobility
19	hospitals	Hospitals	Patient & staff CRM	\N	0.00	INR	t	t	40	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	coming_soon	healthcare
20	clinics	Clinics	Appointments & records	\N	0.00	INR	t	t	41	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	coming_soon	healthcare
21	diagnostics	Diagnostics	Lab & reports	\N	0.00	INR	t	t	42	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	coming_soon	healthcare
22	healthtech	HealthTech	Digital health CRM	\N	0.00	INR	t	t	43	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	coming_soon	healthcare
23	higher_education	Higher Education	University & college CRM	\N	0.00	INR	t	t	50	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	coming_soon	education
24	edtech	EdTech	Online learning CRM	\N	0.00	INR	t	t	51	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	coming_soon	education
25	coaching	Coaching	Coaching institute CRM	\N	0.00	INR	t	t	52	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	available	education
26	career_training	Career & Training	Training programs	\N	0.00	INR	t	t	53	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	coming_soon	education
27	manufacturing	Manufacturing	Production & QC	\N	0.00	INR	t	t	60	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	coming_soon	industrial
28	energy	Energy	Power & utilities	\N	0.00	INR	t	t	61	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	coming_soon	industrial
29	engineering	Engineering	Projects & BOM	\N	0.00	INR	t	t	62	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	coming_soon	industrial
30	b2b_services	B2B Services	Business services CRM	\N	0.00	INR	t	t	63	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	coming_soon	industrial
31	consulting	Consulting	Client & engagement CRM	\N	0.00	INR	t	t	70	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	coming_soon	professional_services
32	agencies	Agencies	Client & project CRM	\N	0.00	INR	t	t	71	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	coming_soon	professional_services
33	legal	Legal	Cases & clients	\N	0.00	INR	t	t	72	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	coming_soon	professional_services
34	it_company	IT Services	Projects, Tickets, Pipeline	\N	0.00	INR	t	t	73	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	available	professional_services
35	staffing	Staffing	Recruitment & placements	\N	0.00	INR	t	t	74	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	coming_soon	professional_services
36	creator_brand_deals	Creator Brand Deals	Brand deal tracking	\N	0.00	INR	t	t	80	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	coming_soon	creators
37	influencer_agencies	Influencer Agencies	Talent & campaigns	\N	0.00	INR	t	t	81	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	coming_soon	creators
38	fmcg_distribution_os	FMCG Distribution OS	FMCG channel management	\N	0.00	INR	t	t	90	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	coming_soon	distribution
39	pharma_distribution_os	Pharma Distribution OS	Pharma distribution CRM	\N	0.00	INR	t	t	91	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	coming_soon	distribution
40	building_materials_os	Building Materials OS	Building materials distribution	\N	0.00	INR	t	t	92	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	coming_soon	distribution
1	fintech	Fintech	Fintech CRM	\N	0.00	INR	t	t	1	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	available	financial_services
3	banking	Banking	Banking workflows	\N	0.00	INR	t	t	3	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	available	financial_services
4	insurance	Insurance	Policy & claims	\N	0.00	INR	t	t	4	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	available	financial_services
11	retail	Retail	Retail POS & CRM	\N	0.00	INR	t	t	20	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	available	commerce
12	ecommerce	E-commerce	Online store CRM	\N	0.00	INR	t	t	21	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	available	commerce
15	logistics	Logistics	Freight & shipment CRM	\N	0.00	INR	t	t	30	2026-09-29 13:26:37.545773	2026-09-29 13:26:37.545773	available	mobility
\.


--
-- TOC entry 6781 (class 0 OID 20472)
-- Dependencies: 375
-- Data for Name: industry_workspaces; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.industry_workspaces (id, tenant_id, template_key, industry_key, location_type, pipeline_stages, modules, fields, automations, ai_agents, defaults, description, sample_deals, is_active, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 6777 (class 0 OID 20427)
-- Dependencies: 371
-- Data for Name: invoices; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.invoices (id, tenant_id, client_id, number, amount, currency, status, issued_at, due_at, paid_at, notes) FROM stdin;
\.


--
-- TOC entry 6686 (class 0 OID 17931)
-- Dependencies: 280
-- Data for Name: it_projects; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.it_projects (id, uuid, tenant_id, name, client_name, client_email, stack, description, stage, value, currency, start_date, end_date, owner_id, created_by, lead_id, tags, notes, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 6783 (class 0 OID 20500)
-- Dependencies: 377
-- Data for Name: it_proposals; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.it_proposals (id, uuid, tenant_id, project_id, proposal_number, title, client_name, client_email, client_phone, client_address, line_items, subtotal, discount, tax_pct, tax_amount, total, currency, valid_until, notes, terms, status, sent_at, viewed_at, accepted_at, rejected_at, rejection_reason, pdf_url, owner_id, created_by, tags, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 6688 (class 0 OID 17980)
-- Dependencies: 282
-- Data for Name: it_tickets; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.it_tickets (id, uuid, tenant_id, project_id, title, description, type, priority, status, due_date, resolved_at, closed_at, assignee_id, created_by, tags, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 6680 (class 0 OID 17834)
-- Dependencies: 274
-- Data for Name: landing_events; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.landing_events (id, uuid, tenant_id, landing_slug, event_type, session_id, source, page_url, user_agent, ip_address, country, city, form_data, extra_data, created_at, utm_source) FROM stdin;
\.


--
-- TOC entry 6703 (class 0 OID 18717)
-- Dependencies: 297
-- Data for Name: lead_campaigns; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.lead_campaigns (id, tenant_id, name, code, channel_id, budget, is_active, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 6701 (class 0 OID 18675)
-- Dependencies: 295
-- Data for Name: lead_channels; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.lead_channels (id, tenant_id, name, slug, kind, default_group_slug, default_pack_slug, monthly_cost, is_active, created_at, updated_at) FROM stdin;
1c8d601e-1627-4a40-bfda-9403ef4b6fe9	\N	Google Ads	google-ads	google_sheets	professional-services	it-services	30000.00	t	2026-10-06 12:16:14.197213	2026-10-06 12:16:14.197213
\.


--
-- TOC entry 6705 (class 0 OID 18766)
-- Dependencies: 299
-- Data for Name: lead_conversions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.lead_conversions (id, tenant_id, channel_id, campaign_id, lead_id, industry_group, stage, status, revenue, occurred_at, created_at) FROM stdin;
\.


--
-- TOC entry 6644 (class 0 OID 16912)
-- Dependencies: 238
-- Data for Name: lead_responses; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.lead_responses (id, tenant_id, lead_id, response_type, response_text, responded_at, created_by) FROM stdin;
\.


--
-- TOC entry 6660 (class 0 OID 17450)
-- Dependencies: 254
-- Data for Name: leads; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.leads (id, tenant_id, uuid, name, email, phone, company_name, designation, website, industry, country, city, message, contact_person, source, status, priority, industry_group, estimated_value, expected_close_date, company_id, contact_id, assigned_to, followup_sequence_id, score, custom_fields, created_at, updated_at, affiliate_id) FROM stdin;
1	1	3d852d84-c233-4072-b158-5d3b63b10ce0	Jane Doe	jane@gmail.com	9193265678	EduRain	\N	\N	\N	\N	\N	Interested	\N	manual	new	low	\N	1000.00	\N	\N	\N	\N	1	0	{"company": "EduRain", "designation": "Trainee", "industry": "", "city": "Mainpuri", "country": "India"}	2026-10-01 11:22:47.581443	2026-10-01 11:31:08.627093	\N
6	1	8e2bb4e2-cf7e-40cd-babd-a0e480ce9955	Carlos Rivera	carlos.rivera@soluciones.mx	+52-5512345678	Soluciones MX SA de CV	Operations Manager	https://soluciones.mx	Logistics	Mexico	Mexico City	Need dispatch automation	\N	webhook	new	low	Logistics	15000.00	2026-07-20	\N	\N	\N	\N	0	{"language": "es"}	2026-10-01 11:59:23.12285	2026-10-01 11:59:23.12285	\N
7	1	9975cc3e-7079-4e68-b1a5-f297466506a0	Emma Wilson	emma.wilson@britfin.co.uk	+44-2071234567	BritFin Holdings	CFO	https://britfin.co.uk	Finance	UK	London	Compliance reporting tool	\N	manual	new	high	Finance	220000.00	2026-10-01	\N	\N	\N	\N	0	{"compliance": "GDPR"}	2026-10-01 11:59:23.12285	2026-10-01 11:59:23.12285	\N
8	1	7e3471dc-b666-498a-851d-bee955de5d75	Yuki Tanaka	yuki.tanaka@sakuratech.jp	+81-9012345678	Sakura Technologies KK	Product Manager	https://sakuratech.jp	Electronics	Japan	Tokyo	Partnership opportunity	\N	referral	new	medium	Electronics	50000.00	2026-08-25	\N	\N	\N	\N	0	{}	2026-10-01 11:59:23.12285	2026-10-01 11:59:23.12285	\N
11	1	b7d1cd62-4e9c-40ad-95d3-5e20297e5820	Liam O'Brien	liam.obrien@dublinsoft.ie	+353-861234567	DublinSoft Ltd	Developer	https://dublinsoft.ie	Software	Ireland	Dublin	API access request	\N	webhook	new	low	Software	10000.00	2026-06-15	\N	\N	\N	\N	0	{}	2026-10-01 11:59:23.12285	2026-10-01 11:59:23.12285	\N
12	1	3a730ef0-c120-4256-848e-6af061d13a1d	Special Chars ñ	maria@test.com	+34-600123456	Compañía Ñ SL	Dirección	https://test.es	Consulting	Spain	Madrid	Mensaje con acentos y ñ	\N	manual	new	medium	Consulting	18000.00	2026-09-15	\N	\N	\N	\N	0	{"region": "es-ES"}	2026-10-01 11:59:23.12285	2026-10-01 11:59:23.12285	\N
13	1	e6048043-8e52-48b1-a7d4-2ab21903bd16	Zero Value Lead	zero.value@test.com	+1-555-0400	ZeroCo	Intern	https://zeroco.com	Education	USA	Austin	No budget yet	\N	manual	new	low	Education	0.00	2026-12-31	\N	\N	\N	\N	0	{}	2026-10-01 11:59:23.12285	2026-10-01 11:59:23.12285	\N
14	1	21cf08f0-b4e8-4e59-936f-8a984ce083d2	Future Close Date	future@test.com	+1-555-0500	FutureCo	VP	https://futureco.com	Healthcare	USA	Seattle	Long term planning	\N	manual	new	medium	Healthcare	110000.00	2027-06-30	\N	\N	\N	\N	0	{"long_term": true}	2026-10-01 11:59:23.12285	2026-10-01 11:59:23.12285	\N
15	1	8ef2d3e4-8216-4fef-839e-c965d95e8779	Missing Optional Fields	minimal@test.com	\N	\N	\N	\N	\N	\N	\N	\N	\N	webhook	new	new	medium	0.00	\N	\N	\N	\N	\N	0	{}	2026-10-01 11:59:23.12285	2026-10-01 11:59:23.12285	\N
3	1	653be317-7acd-4e2a-a348-df126ba9606d	Priya Sharma	sizzling2025@gmail.com	+91-9876543210	TechNova Pvt Ltd	CTO	https://technova.in	IT Services	India	Bangalore	Looking for API integration	\N	webhook	won	medium	IT Services	30000.00	2026-07-15	\N	\N	\N	\N	0	{"source_campaign": "summer2026", "company": "TechNova Pvt Ltd", "designation": "CTO", "industry": "IT Services", "city": "Bangalore", "country": "India"}	2026-10-01 11:59:23.12285	2026-10-01 07:54:55.372689	\N
2	1	4f87b251-8db8-4bd7-9823-dbaa874f1518	John Smith	john.smith@acme.com	+1-555-0101	Acme Corporation	CEO	https://acme.com	Technology	USA	New York	Interested in enterprise plan	\N	manual	won	high	Software	55000.00	2026-06-30	\N	\N	\N	\N	0	{"budget_confirmed": true, "demo_requested": true}	2026-10-01 11:59:23.12285	2026-10-01 07:56:15.589874	\N
4	1	a6d9feca-36d7-4a95-a3f2-9892e21a3b8a	Michael Chen	michael.chen@globex.cn	+86-13800138000	Globex International	Procurement Head	https://globex.cn	Manufacturing	China	Shanghai	Bulk order inquiry	\N	referral	contacted	high	Manufacturing	160000.00	2026-08-01	\N	\N	\N	\N	0	{"bulk_order": true}	2026-10-01 11:59:23.12285	2026-10-05 11:48:51.483837	\N
16	2	044e5258-4799-4e69-8fe2-06884bce805d	XYZ	xyz@gmail.com	7459270933	property	Manager	string	Real Estate CRM	India	Noida	I want know about property	XYZ	webhook	new	medium	\N	0.00	\N	3	4	\N	\N	0	{"additionalProp1": {}}	2026-10-05 07:26:55.47912	2026-10-05 12:56:55.413989	\N
9	1	48facb1a-a2b0-4b67-a621-37393e5fc700	Ahmed Hassan	ahmed.hassan@nilecom.eg	+20-1001234567	NileCom Solutions	IT Manager	https://nilecom.eg	Telecom	Egypt	Cairo	Cloud migration project	\N	webhook	contacted	high	Telecom	95000.00	2026-09-05	\N	\N	4	\N	0	{"cloud": true}	2026-10-01 11:59:23.12285	2026-10-05 11:48:53.759839	\N
10	1	dab5780b-d366-4662-9bf4-4e71e7ff5139	Sofia Rossi	sofia.rossi@moda.it	+39-0212345678	Moda Italia SRL	Brand Manager	https://moda.it	Fashion	Italy	Milan	E-commerce platform	\N	manual	new	medium	Retail	35000.00	2026-07-30	\N	\N	4	\N	0	{}	2026-10-01 11:59:23.12285	2026-10-01 11:59:23.12285	\N
5	1	33431f00-6c8e-45f7-bd2c-314e4e015f55	Aisha Khan	aisha.khan@fze.ae	+971-501234567	Future Zone Enterprises	Marketing Director	https://futurezone.ae	Real Estate	UAE	Dubai	Interested in CRM solution	\N	manual	new	medium	Real Estate	80000.00	2026-09-10	\N	\N	4	\N	0	{}	2026-10-01 11:59:23.12285	2026-10-01 11:59:23.12285	\N
\.


--
-- TOC entry 6670 (class 0 OID 17673)
-- Dependencies: 264
-- Data for Name: meetings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.meetings (id, tenant_id, uuid, title, description, agenda, scheduled_at, duration_minutes, status, meeting_type, location, meeting_link, attendees, notes, outcome, created_by, lead_id, contact_id, company_id, created_at, updated_at, industry_group) FROM stdin;
\.


--
-- TOC entry 6678 (class 0 OID 17798)
-- Dependencies: 272
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.notifications (id, uuid, user_id, tenant_id, type, title, message, is_read, read_at, entity_type, entity_id, action_url, extra_data, created_at) FROM stdin;
\.


--
-- TOC entry 6707 (class 0 OID 18846)
-- Dependencies: 301
-- Data for Name: pack_configs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.pack_configs (id, tenant_id, group_slug, pack_slug, name, tagline, description, gradient, record_label, record_label_plural, party_label, value_label, stages, won_stages, lost_stages, fields, kpi_labels, verifications, agents, is_custom, archived_at, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 6698 (class 0 OID 18618)
-- Dependencies: 292
-- Data for Name: pack_documents; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.pack_documents (id, record_id, name, doc_type, status, storage_path, uploaded_by, created_at) FROM stdin;
\.


--
-- TOC entry 6699 (class 0 OID 18640)
-- Dependencies: 293
-- Data for Name: pack_payments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.pack_payments (id, record_id, kind, label, amount, currency, status, due_date, paid_at, reference, method, decision_note, created_at, payer_note, submitted_at, submitted_by, created_by, updated_at) FROM stdin;
\.


--
-- TOC entry 6697 (class 0 OID 18586)
-- Dependencies: 291
-- Data for Name: pack_records; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.pack_records (id, tenant_id, group_slug, pack_slug, title, stage, value, contact_name, contact_email, city, owner_id, won, deleted_at, created_at, updated_at, contact_phone, notes) FROM stdin;
ed642ec4-ff3c-4197-81f2-3174eb673a03	\N	professional-services	it-services	delivery deal	Discovery	250000.00	Pallavi Mishra	superadmin.digi@gmail.com	noida	1	f	\N	2026-10-06 15:41:44.850437	2026-10-06 15:41:44.850437	\N	\N
\.


--
-- TOC entry 6696 (class 0 OID 18549)
-- Dependencies: 290
-- Data for Name: payment_entries; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.payment_entries (id, tenant_id, bank_account_id, direction, category, party, amount, utr, memo, entry_date, created_by, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 6717 (class 0 OID 19026)
-- Dependencies: 311
-- Data for Name: payout_accounts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.payout_accounts (id, tenant_id, uuid, user_id, affiliate_id, holder_name, bank_name, account_number, ifsc, upi_id, balance, is_demo, is_active, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 6719 (class 0 OID 19067)
-- Dependencies: 313
-- Data for Name: payout_transfers; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.payout_transfers (id, tenant_id, uuid, account_id, amount, utr, note, created_by, created_at) FROM stdin;
\.


--
-- TOC entry 6708 (class 0 OID 18886)
-- Dependencies: 302
-- Data for Name: proposal_events; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.proposal_events (id, proposal_id, tenant_id, event_type, description, actor_id, metadata, created_at) FROM stdin;
\.


--
-- TOC entry 6654 (class 0 OID 17361)
-- Dependencies: 248
-- Data for Name: proposal_templates; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.proposal_templates (id, tenant_id, title, description, category, owner_label, amount, currency, terms, content, shared_with_team, created_by, created_at, updated_at) FROM stdin;
1	1	Web Development Proposal	Custom web application development with modern stack.	it_company	Sales Team	500000.00	INR	50% advance. 50% on delivery. 30 days support included.	{"sections": [{"title": "Project Overview", "body": "Custom web application tailored to your business."}, {"title": "Scope of Work", "body": "Requirements, UI/UX, backend, frontend, testing, deployment."}, {"title": "Tech Stack", "body": "React, Node.js, PostgreSQL, AWS"}, {"title": "Timeline", "body": "12 weeks from kickoff"}, {"title": "Commercial Terms", "body": "\\u20b95,00,000. 50% advance, 50% on delivery."}]}	t	\N	2026-10-01 12:55:53.683071	2026-10-01 12:55:53.683071
2	1	Mobile App Development Proposal	iOS + Android app built with React Native.	it_company	Sales Team	800000.00	INR	40% advance. 30% alpha. 30% final. 60 days support.	{"sections": [{"title": "Overview", "body": "Cross-platform mobile app for iOS & Android."}, {"title": "Scope", "body": "UI/UX, React Native, APIs, push, app stores."}, {"title": "Timeline", "body": "16 weeks total"}, {"title": "Commercial Terms", "body": "\\u20b98,00,000 in 3 milestones."}]}	t	\N	2026-10-01 12:55:53.683071	2026-10-01 12:55:53.683071
3	1	Annual Support & Maintenance Contract	12-month AMC with SLA-based support.	it_company	Sales Team	200000.00	INR	Annual upfront. SLA: 4/8/24/72 hours.	{"sections": [{"title": "Service Overview", "body": "Support & maintenance for existing applications."}, {"title": "Coverage", "body": "Bug fixes, minor enhancements, monitoring, backups."}, {"title": "SLA", "body": "Critical 4hr / High 8hr / Medium 24hr / Low 72hr."}, {"title": "Commercial Terms", "body": "\\u20b92,00,000 annual, upfront."}]}	t	\N	2026-10-01 12:55:53.683071	2026-10-01 12:55:53.683071
4	2	Property Sale Agreement	Standard sale agreement for residential/commercial property.	real_estate	Sales Team	0.00	INR	10% token advance. Balance on registration.	{"sections": [{"title": "Parties", "body": "Seller: [Name] | Buyer: [Name]"}, {"title": "Property Details", "body": "Area, Type, Floor, Parking, Furnishing"}, {"title": "Sale Consideration", "body": "Total, Token, Balance"}, {"title": "Payment Schedule", "body": "Token \\u2192 40% \\u2192 Balance on registration"}, {"title": "Timeline", "body": "Registration within 90 days"}]}	t	1	2026-10-05 12:03:33.990771	2026-10-05 12:03:33.990771
5	2	Rental Agreement	Standard 11-month residential rental agreement.	real_estate	Sales Team	0.00	INR	3 months deposit. Rent by 5th of month.	{"sections": [{"title": "Parties", "body": "Landlord | Tenant"}, {"title": "Term", "body": "11 months, renewable"}, {"title": "Rent & Deposit", "body": "Monthly rent + 3x deposit"}, {"title": "Terms", "body": "Rent due 5th, no structural changes, 1-month notice"}]}	t	1	2026-10-05 12:03:33.990771	2026-10-05 12:03:33.990771
6	2	Property Management Contract	Annual property management services.	real_estate	Sales Team	120000.00	INR	8% of monthly rent. 12-month minimum.	{"sections": [{"title": "Service Scope", "body": "Complete property management."}, {"title": "Services", "body": "Tenant sourcing, rent collection, maintenance, inspections."}, {"title": "Fee Structure", "body": "8% management fee + 1-month onboarding."}]}	t	1	2026-10-05 12:03:33.990771	2026-10-05 12:03:33.990771
\.


--
-- TOC entry 6664 (class 0 OID 17541)
-- Dependencies: 258
-- Data for Name: proposals; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.proposals (id, tenant_id, uuid, lead_id, title, description, amount, currency, status, valid_until, terms, public_token, probability, close_date, owner, version, approval_status, pipeline_stage, lead_name, template_id, sent_at, viewed_at, accepted_at, declined_at, created_by, created_at, updated_at, contact_id, contact_name, contact_email, company_name, notes, document_content, industry) FROM stdin;
2	1	57cb5adb-202f-4a35-a1f9-4e3dafbc1b29	3	Web Development Proposal	Custom web application development with modern stack.	500000.00	INR	accepted	\N	50% advance. 50% on delivery. 30 days support included.	WReSW6uthGHHLQwy_537_G2e99Irt42sxgnv_gE5YcU	50	\N	Priya Sharma	v1	approved	in_pipeline	Priya Sharma	1	2026-10-01 07:46:23.269698	\N	2026-10-01 07:49:44.093587	\N	2	2026-10-01 13:11:18.391635	2026-10-01 13:20:35.889066	\N	\N	\N	\N	\N	\N	\N
1	1	8da6bb61-9930-4cf3-8f48-b252281c85f1	3	Testing	Des testing	5000.00	INR	accepted	2026-10-10	\N	ujksABilC_U5J5X6vdJjYImaE-8wBNPRliROuRFiP7o	50	2026-10-06	Priya Sharma	v1	approved	in_pipeline	Priya Sharma	\N	2026-10-01 07:09:51.649383	\N	2026-10-01 07:54:55.366275	\N	2	2026-10-01 12:36:11.134416	2026-10-01 13:24:55.35453	\N	\N	\N	\N	\N	\N	\N
3	1	c45eebcd-85d7-4b3b-9f95-8bc219db9749	2	Annual Support & Maintenance Contract	12-month AMC with SLA-based support.	200000.00	INR	accepted	\N	# Annual Support & Maintenance Contract\n\n**Date:** 01 Oct 2026\n**Amount:** ₹200,000.00 INR\n\n---\n\n## 1. Service Overview\n\nSupport & maintenance for existing applications.\n\n## 2. Coverage\n\nBug fixes, minor enhancements, monitoring, backups.\n\n## 3. SLA\n\nCritical 4hr / High 8hr / Medium 24hr / Low 72hr.\n\n## 4. Commercial Terms\n\n₹2,00,000 annual, upfront.\n\n## Commercial Terms\n\nAnnual upfront. SLA: 4/8/24/72 hours.\n\n---\n\n*Thank you for your consideration.*	EGTiEXL5DETgOVyIrgLb3Nc2QbbxotbSKIMZIS5q62Y	50	\N	John Smith	v1	approved	in_pipeline	John Smith	3	2026-10-01 07:56:09.864598	\N	2026-10-01 07:56:15.583137	\N	2	2026-10-01 13:26:00.604581	2026-10-01 13:26:15.570053	\N	\N	\N	\N	\N	\N	\N
\.


--
-- TOC entry 6757 (class 0 OID 19969)
-- Dependencies: 351
-- Data for Name: re_assignment_rules; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.re_assignment_rules (id, tenant_id, name, city, segment, budget_min, budget_max, team, agent_id, priority, active, owner_id, created_at) FROM stdin;
\.


--
-- TOC entry 6755 (class 0 OID 19940)
-- Dependencies: 349
-- Data for Name: re_channel_partners; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.re_channel_partners (id, tenant_id, uuid, name, company, phone, email, city, rera_number, specialization, commission_pct, owner_id, is_active, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 6751 (class 0 OID 19880)
-- Dependencies: 345
-- Data for Name: re_clients; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.re_clients (id, tenant_id, uuid, full_name, phone, alt_phone, whatsapp, email, occupation, source, channel_partner_id, referred_by, intent, segment, preferred_city, preferred_location, bhk, budget_min, budget_max, size_min, possession_pref, purpose, timeline_days, loan_required, down_payment, requirement, status, temperature, lost_reason, last_contacted_at, assigned_team, agent_id, ai_score, ai_score_reason, kyc_status, kyc_documents, converted_deal_id, owner_id, custom_fields, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 6771 (class 0 OID 20246)
-- Dependencies: 365
-- Data for Name: re_commissions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.re_commissions (id, tenant_id, deal_id, partner_id, booking_value, pct, amount, tds_pct, status, paid_on, reference, owner_id, created_at) FROM stdin;
\.


--
-- TOC entry 6753 (class 0 OID 19912)
-- Dependencies: 347
-- Data for Name: re_deals; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.re_deals (id, tenant_id, uuid, client_id, property_id, project_id, buyer_user_id, buyer_email, buyer_name, buyer_phone, client_name, client_phone, property_title, property_tower, property_unit_no, property_location, property_city, expected_value, final_value, discount, discount_pct, booking_amount, stage, doc_status, channel_partner_id, owner_id, agent_id, booking_date, closed_at, next_action_at, notes, custom_fields, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 6765 (class 0 OID 20126)
-- Dependencies: 359
-- Data for Name: re_documents; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.re_documents (id, tenant_id, deal_id, uuid, doc_type, file_url, file_name, file_size, status, uploaded_by, verified_by, verified_at, rejection_reason, created_at) FROM stdin;
\.


--
-- TOC entry 6761 (class 0 OID 20045)
-- Dependencies: 355
-- Data for Name: re_followups; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.re_followups (id, tenant_id, uuid, client_id, kind, due_at, done, done_at, notes, owner_id, created_at) FROM stdin;
\.


--
-- TOC entry 6769 (class 0 OID 20207)
-- Dependencies: 363
-- Data for Name: re_loans; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.re_loans (id, tenant_id, deal_id, client_id, bank, amount, officer, status, owner_id, notes, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 6767 (class 0 OID 20168)
-- Dependencies: 361
-- Data for Name: re_negotiations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.re_negotiations (id, tenant_id, deal_id, list_price, customer_offer, seller_quote, final_price, discount_pct, status, approval_level, approved_by, approved_at, note, owner_id, created_at) FROM stdin;
\.


--
-- TOC entry 6763 (class 0 OID 20081)
-- Dependencies: 357
-- Data for Name: re_payment_schedule; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.re_payment_schedule (id, tenant_id, deal_id, uuid, milestone, amount, paid_amount, due_date, paid_on, reference, status, reported_at, reported_amount, reported_ref, confirmed_at, confirmed_by, notes, owner_id, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 6749 (class 0 OID 19848)
-- Dependencies: 343
-- Data for Name: re_projects; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.re_projects (id, tenant_id, uuid, name, developer, city, location, rera_number, project_type, total_units, towers, floors, amenities, payment_plans, brochure_url, possession_date, price_min, price_max, owner_id, is_active, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 6759 (class 0 OID 20002)
-- Dependencies: 353
-- Data for Name: re_properties; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.re_properties (id, tenant_id, uuid, project_id, title, tower, floor_no, unit_no, property_type, bhk, bedrooms, bathrooms, balconies, carpet_area, super_area, area_sqft, facing, furnishing, parking, construction_status, price, city, location, rera_number, possession_date, inventory_status, status, listing_type, images, owner_id, is_active, custom_fields, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 6773 (class 0 OID 20287)
-- Dependencies: 367
-- Data for Name: re_site_visits; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.re_site_visits (id, tenant_id, uuid, client_id, property_id, project_id, deal_id, scheduled_at, checkin_at, checkout_at, checkin_method, lat, lng, agent_name, meeting_point, status, interest, feedback, notes, next_action, ai_summary, owner_id, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 6690 (class 0 OID 18033)
-- Dependencies: 284
-- Data for Name: role_change_history; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.role_change_history (id, uuid, tenant_id, user_id, user_name, user_email, actor_id, actor_name, actor_email, old_role, new_role, notes, created_at) FROM stdin;
\.


--
-- TOC entry 6630 (class 0 OID 16524)
-- Dependencies: 224
-- Data for Name: roles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.roles (id, name, label, description, level, permissions, created_at) FROM stdin;
1	super_admin	Super Admin	\N	100	["*"]	2026-09-16 12:31:45.886452
2	admin	Admin	\N	80	["users.*", "deals.*"]	2026-09-16 12:31:45.886452
3	manager	Manager	\N	60	["users.read", "deals.*", "tasks.*"]	2026-09-16 12:31:45.886452
4	executive	Executive	\N	40	["deals.*", "tasks.*"]	2026-09-16 12:31:45.886452
5	agent	Agent	\N	20	["deals.read", "tasks.read"]	2026-09-16 12:31:45.886452
6	client	Client	\N	10	["deals.read"]	2026-09-16 12:31:45.886452
\.


--
-- TOC entry 6789 (class 0 OID 20613)
-- Dependencies: 383
-- Data for Name: system_settings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.system_settings (id, bharat_verify_balance, bharat_verify_last_synced_at, updated_at) FROM stdin;
1	0.00	2026-10-13 10:47:21.09058+05:30	2026-10-13 16:17:21.083419+05:30
\.


--
-- TOC entry 6674 (class 0 OID 17742)
-- Dependencies: 268
-- Data for Name: task_attachments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.task_attachments (id, task_id, file_name, file_url, file_size, file_type, uploaded_by, created_at) FROM stdin;
\.


--
-- TOC entry 6666 (class 0 OID 17584)
-- Dependencies: 260
-- Data for Name: tasks; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tasks (id, tenant_id, uuid, title, description, status, priority, due_date, completed_at, assigned_to, created_by, lead_id, contact_id, company_id, deal_id, tags, attachments, created_at, updated_at, industry_group) FROM stdin;
1	1	0819ff9f-47f9-42bf-b210-c87fdfea7244	Make report	report of our expenses	pending	high	2026-10-10	\N	2	2	\N	\N	\N	\N	[]	[]	2026-10-01 11:45:50.599198	2026-10-01 11:45:50.599198	\N
\.


--
-- TOC entry 6684 (class 0 OID 17884)
-- Dependencies: 278
-- Data for Name: tenant_industries; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tenant_industries (id, uuid, tenant_id, industry_id, granted_by, status, granted_at, expires_at, revoked_at, notes, created_at, updated_at) FROM stdin;
1	d3738e09-8f23-4835-9851-bdca1b755492	1	34	1	active	2026-10-01 11:17:13.233379	\N	\N	\N	2026-10-01 11:17:13.233379	2026-10-01 11:17:13.233379
2	a34e17e8-547f-4166-9841-476cb596d726	2	8	1	active	2026-10-05 12:03:33.990771	\N	\N	\N	2026-10-05 12:03:33.990771	2026-10-05 12:03:33.990771
\.


--
-- TOC entry 6636 (class 0 OID 16795)
-- Dependencies: 230
-- Data for Name: tenant_stages; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tenant_stages (id, tenant_id, name, color, order_index, is_won, is_lost, created_at) FROM stdin;
\.


--
-- TOC entry 6628 (class 0 OID 16506)
-- Dependencies: 222
-- Data for Name: tenants; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tenants (id, name, subdomain, branding, settings, status, created_at, updated_at, webhook_id, api_key, auto_followup_enabled, default_followup_sequence_id, default_assignee_id, industry_template, plan, tagline, primary_color, accent_color, logo_url, custom_domain) FROM stdin;
1	TechStore	techstore	{}	{"webhook_enabled": true}	active	2026-10-01 11:17:13.233379	2026-10-01 11:30:56.273766	wh_glrBuvcW9HKBmJZsklFyHg	zPGuByi4RveBmOV_sTbGkahrFugPytrlH_S0cq7LRjM	t	1	\N	it_services	starter	\N	#2563eb	#f59e0b	\N	\N
2	Property Dealer	property-dealer	{}	{"webhook_enabled": true}	active	2026-10-05 12:03:33.990771	2026-10-05 12:05:12.776847	wh_wGNMULd7f_5C5ezAlYM65Q	L3I_jpyNE9EwC-DTeuZAfBVFBWbktfZBs4DBnZkPyBM	f	\N	\N	real_estate	pro	build your dream  with us	#2563eb	#f59e0b	\N	\N
\.


--
-- TOC entry 6676 (class 0 OID 17767)
-- Dependencies: 270
-- Data for Name: ticket_attachments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.ticket_attachments (id, ticket_id, message_id, file_name, file_url, file_size, file_type, uploaded_by, created_at) FROM stdin;
\.


--
-- TOC entry 6672 (class 0 OID 17718)
-- Dependencies: 266
-- Data for Name: ticket_messages; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.ticket_messages (id, ticket_id, sender_id, sender_type, sender_name, sender_email, message, is_internal, created_at) FROM stdin;
\.


--
-- TOC entry 6662 (class 0 OID 17500)
-- Dependencies: 256
-- Data for Name: tickets; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.tickets (id, tenant_id, uuid, subject, description, ticket_number, requester_name, requester_email, requester_phone, requester_id, status, priority, urgency, category, assigned_to, created_by, sla_due_at, sla_breached, first_response_at, resolved_at, closed_at, tags, custom_fields, created_at, updated_at, industry_group) FROM stdin;
\.


--
-- TOC entry 6626 (class 0 OID 16411)
-- Dependencies: 220
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, full_name, email, password_hash, role, status, tenant_id, reset_token, reset_token_expires, last_login, created_at, updated_at, email_verified, failed_login_attempts, locked_until, invited_by, invite_accepted_at, last_password_change, phone, avatar_url, department, designation, refresh_token, refresh_token_expires, is_active, must_change_password, manager_id) FROM stdin;
4	Sizzle	sizzling2025@gmail.com	$2b$12$ZEBrYxk/jSqA7/pXnmkMW.FvVKhsqX7G8qJ8Otje7u1iZ0na5YiUu	executive	active	1	\N	\N	2026-10-07 13:10:03.347286+05:30	2026-10-01 12:04:25.954344+05:30	2026-10-07 13:10:12.350508+05:30	f	0	\N	2	\N	2026-10-01 06:36:19.124381	\N	\N	\N	\N	\N	\N	t	f	\N
1	DigiCRM	superadmin.digi@gmail.com	$2b$12$ZfppkVrUl3fugNWvYCLGseSP3fHTh1ojwnqZ5h0Kow97GIE0WKeNi	super_admin	active	\N	\N	\N	2026-10-12 18:31:56.810303+05:30	2026-10-01 10:45:58.258582+05:30	2026-10-13 15:17:42.278741+05:30	t	0	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	t	f	\N
5	Pallavi Mishra	pallavi.digizene@gmail.com	$2b$12$1v78sGCaROHfO0JTwaNp/eEKwue75lCbblr7ZZc6S2QNXidajj6YK	admin	active	2	\N	\N	2026-10-13 15:17:52.701085+05:30	2026-10-05 12:03:33.990771+05:30	2026-10-13 15:17:52.714166+05:30	f	0	\N	1	\N	2026-10-05 06:35:13.654775	\N	\N	\N	\N	b008dfb242a5d417f93aa27c8b47ac201a916cc75103710595b42c7df6b8317f	2026-10-20 15:17:52.73123+05:30	t	f	\N
2	Yash Gaur	gauryashmpi@gmail.com	$2b$12$ybfkC6NuvCd4M1UMHOfoWugOfhJLaFoWpp27t2PDN6iT1sf1Od4jC	admin	active	1	\N	\N	2026-10-13 15:14:15.426164+05:30	2026-10-01 11:17:13.233379+05:30	2026-10-13 16:14:16.79641+05:30	f	0	\N	1	\N	2026-10-01 05:49:31.570121	\N	\N	\N	\N	66aa26c2cdbc870cd7a8f3b9c904d1356e180196d282a1301de9fd8af661ce28	2026-10-20 16:14:16.803008+05:30	t	f	\N
\.


--
-- TOC entry 6791 (class 0 OID 20622)
-- Dependencies: 385
-- Data for Name: verification_checks; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.verification_checks (id, tenant_id, user_id, check_type, reference_type, reference_id, input_masked, status, result, error_message, cost, wallet_txn_id, provider, provider_ref, created_at, completed_at) FROM stdin;
1	2	5	pan	\N	\N	GJPPM****Q	error	{"message": "BharatEVerify 404: {'message': 'The route api/v1/pan-details could not be found.', 'exception': 'Symfony\\\\\\\\Component\\\\\\\\HttpKernel\\\\\\\\Exception\\\\\\\\NotFoundHttpException', 'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\AbstractRouteCollection.php', 'line': 44, 'trace': [{'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\RouteCollection.php', 'line': 162, 'function': 'handleMatchedRoute', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\AbstractRouteCollection', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\Router.php', 'line': 761, 'function': 'match', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\RouteCollection', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\Router.php', 'line': 748, 'function': 'findRoute', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\Router', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\Router.php', 'line': 737, 'function': 'dispatchToRoute', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\Router', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel.php', 'line': 200, 'function': 'dispatch', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\Router', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 144, 'function': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TransformsRequest.php', 'line': 21, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\ConvertEmptyStringsToNull.php', 'line': 31, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TransformsRequest', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\ConvertEmptyStringsToNull', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TransformsRequest.php', 'line': 21, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TrimStrings.php', 'line': 40, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TransformsRequest', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TrimStrings', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\ValidatePostSize.php', 'line': 27, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\ValidatePostSize', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\PreventRequestsDuringMaintenance.php', 'line': 99, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\PreventRequestsDuringMaintenance', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\HandleCors.php', 'line': 62, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\HandleCors', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TrustProxies.php', 'line': 39, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TrustProxies', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 119, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel.php', 'line': 175, 'function': 'then', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel.php', 'line': 144, 'function': 'sendRequestThroughRouter', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\public\\\\\\\\index.php', 'line': 51, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\resources\\\\\\\\server.php', 'line': 16, 'function': 'require_once'}]}"}	\N	10.00	2	bharat_verify	\N	2026-10-12 12:24:01.958216+05:30	2026-10-12 06:54:03.073461+05:30
2	2	5	pan	\N	\N	GJPPM****Q	error	{"message": "BharatEVerify 404: {'message': 'The route api/v1/pan-details could not be found.', 'exception': 'Symfony\\\\\\\\Component\\\\\\\\HttpKernel\\\\\\\\Exception\\\\\\\\NotFoundHttpException', 'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\AbstractRouteCollection.php', 'line': 44, 'trace': [{'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\RouteCollection.php', 'line': 162, 'function': 'handleMatchedRoute', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\AbstractRouteCollection', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\Router.php', 'line': 761, 'function': 'match', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\RouteCollection', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\Router.php', 'line': 748, 'function': 'findRoute', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\Router', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\Router.php', 'line': 737, 'function': 'dispatchToRoute', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\Router', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel.php', 'line': 200, 'function': 'dispatch', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\Router', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 144, 'function': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TransformsRequest.php', 'line': 21, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\ConvertEmptyStringsToNull.php', 'line': 31, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TransformsRequest', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\ConvertEmptyStringsToNull', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TransformsRequest.php', 'line': 21, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TrimStrings.php', 'line': 40, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TransformsRequest', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TrimStrings', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\ValidatePostSize.php', 'line': 27, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\ValidatePostSize', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\PreventRequestsDuringMaintenance.php', 'line': 99, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\PreventRequestsDuringMaintenance', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\HandleCors.php', 'line': 62, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\HandleCors', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TrustProxies.php', 'line': 39, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TrustProxies', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 119, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel.php', 'line': 175, 'function': 'then', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel.php', 'line': 144, 'function': 'sendRequestThroughRouter', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\public\\\\\\\\index.php', 'line': 51, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\resources\\\\\\\\server.php', 'line': 16, 'function': 'require_once'}]}"}	\N	10.00	3	bharat_verify	\N	2026-10-12 12:24:34.537955+05:30	2026-10-12 06:54:34.880205+05:30
3	2	5	pan	\N	\N	GJPPM****Q	error	{"message": "BharatEVerify 404: {'message': 'The route api/v1/pan-details could not be found.', 'exception': 'Symfony\\\\\\\\Component\\\\\\\\HttpKernel\\\\\\\\Exception\\\\\\\\NotFoundHttpException', 'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\AbstractRouteCollection.php', 'line': 44, 'trace': [{'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\RouteCollection.php', 'line': 162, 'function': 'handleMatchedRoute', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\AbstractRouteCollection', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\Router.php', 'line': 761, 'function': 'match', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\RouteCollection', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\Router.php', 'line': 748, 'function': 'findRoute', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\Router', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\Router.php', 'line': 737, 'function': 'dispatchToRoute', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\Router', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel.php', 'line': 200, 'function': 'dispatch', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\Router', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 144, 'function': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TransformsRequest.php', 'line': 21, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\ConvertEmptyStringsToNull.php', 'line': 31, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TransformsRequest', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\ConvertEmptyStringsToNull', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TransformsRequest.php', 'line': 21, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TrimStrings.php', 'line': 40, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TransformsRequest', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TrimStrings', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\ValidatePostSize.php', 'line': 27, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\ValidatePostSize', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\PreventRequestsDuringMaintenance.php', 'line': 99, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\PreventRequestsDuringMaintenance', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\HandleCors.php', 'line': 62, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\HandleCors', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TrustProxies.php', 'line': 39, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TrustProxies', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 119, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel.php', 'line': 175, 'function': 'then', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel.php', 'line': 144, 'function': 'sendRequestThroughRouter', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\public\\\\\\\\index.php', 'line': 51, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\resources\\\\\\\\server.php', 'line': 16, 'function': 'require_once'}]}"}	\N	10.00	4	bharat_verify	\N	2026-10-12 12:49:26.472992+05:30	2026-10-12 07:19:27.073791+05:30
4	2	5	pan	\N	\N	GJPPM****Q	error	{"message": "BharatEVerify 403: {'status': False, 'status_code': 'PL001', 'message': 'Plan not set, contact to support..'}"}	\N	10.00	5	bharat_verify	\N	2026-10-12 12:56:56.974416+05:30	2026-10-12 07:26:57.835843+05:30
5	2	5	pan	\N	\N	GJPPM****Q	error	{"message": "BharatEVerify 403: {'status': False, 'message': 'Authentication failed ! 192.168.1.79'}"}	\N	10.00	6	bharat_verify	\N	2026-10-12 13:03:34.74065+05:30	2026-10-12 07:33:35.532889+05:30
6	2	5	pan	\N	\N	GJPPM****Q	error	{"message": "BharatEVerify 403: {'status': False, 'message': 'Authentication failed ! 192.168.1.79'}"}	\N	10.00	7	bharat_verify	\N	2026-10-12 13:04:07.615844+05:30	2026-10-12 07:34:09.443385+05:30
7	2	5	pan	\N	\N	GJPPM****Q	error	{"message": "BharatEVerify 403: {'status': False, 'message': 'Authentication failed ! 192.168.1.79'}"}	\N	10.00	8	bharat_verify	\N	2026-10-12 13:12:46.853308+05:30	2026-10-12 07:42:47.381785+05:30
8	2	5	pan	\N	\N	GJPPM****Q	error	{"message": "BharatEVerify 403: {'status': False, 'message': 'Authentication failed ! 192.168.1.79'}"}	\N	10.00	9	bharat_verify	\N	2026-10-12 13:13:07.784881+05:30	2026-10-12 07:43:09.4815+05:30
9	2	5	pan	\N	\N	GJPPM****Q	error	{"message": "BharatEVerify 403: {'status': False, 'message': 'Authentication failed ! 192.168.1.79'}"}	\N	10.00	10	bharat_verify	\N	2026-10-12 13:31:20.556157+05:30	2026-10-12 08:01:21.035323+05:30
10	2	5	pan	\N	\N	GJPPM****Q	success	{"dob": "11/08/1970", "pan": "ABCPE1234Z", "email": "", "valid": true, "gender": "male", "mobile": "", "address": {"city": "", "state": "", "country": "INDIA", "pincode": "", "locality": "", "street_name": "", "building_name": ""}, "message": "Pan details fetched successfully.", "pan_type": "Individual", "last_name": "DOE", "first_name": "JOHN", "holder_name": "JOHN DOE", "middle_name": "", "status_code": "SU01", "aadhaar_linked": true, "aadhaar_number": "XXXXXXXX1234"}	\N	10.00	11	bharat_verify	\N	2026-10-12 14:56:33.005946+05:30	2026-10-12 09:26:33.665438+05:30
11	2	5	aadhaar	\N	\N	XXXX-XXXX-6404	error	{"message": "BharatEVerify 422: {'status': False, 'message': 'Required field missing.', 'errors': {'id_number': ['The id number field is required.']}}"}	\N	15.00	12	bharat_verify	\N	2026-10-12 15:02:10.94443+05:30	2026-10-12 09:32:12.546882+05:30
12	2	5	aadhaar	\N	\N	XXXX-XXXX-6404	failed	{"valid": false, "reason": "Aadhaar verified successfully"}	Aadhaar verified successfully	15.00	13	bharat_verify	\N	2026-10-12 15:05:07.583361+05:30	2026-10-12 09:35:08.172005+05:30
13	2	5	aadhaar	\N	\N	XXXX-XXXX-0197	failed	{"valid": false, "reason": "Aadhaar verified successfully"}	Aadhaar verified successfully	15.00	14	bharat_verify	\N	2026-10-12 15:06:11.737088+05:30	2026-10-12 09:36:12.257269+05:30
14	2	5	aadhaar	\N	\N	XXXX-XXXX-6404	failed	{"message": "'NoneType' object has no attribute 'get'"}	'NoneType' object has no attribute 'get'	15.00	15	bharat_verify	\N	2026-10-12 15:14:24.620179+05:30	2026-10-12 09:44:25.124687+05:30
15	2	5	pan	\N	\N	84319****4	failed	{"message": "BharatEVerify 422: {'status': False, 'message': 'Required field missing.', 'errors': {'pan': ['The pan field format is invalid.']}}"}	BharatEVerify 422: {'status': False, 'message': 'Required field missing.', 'errors': {'pan': ['The pan field format is invalid.']}}	10.00	17	bharat_verify	\N	2026-10-12 15:21:35.051003+05:30	2026-10-12 09:51:35.613982+05:30
16	2	5	aadhaar	\N	\N	XXXX-XXXX-6404	success	{"valid": true, "message": "Aadhaar verified successfully", "last_four": "6404", "status_code": null, "verhoeff_ok": true, "raw_response": {}, "aadhaar_number": "XXXX-XXXX-6404"}	\N	15.00	19	bharat_verify	\N	2026-10-12 15:22:28.39227+05:30	2026-10-12 09:52:28.900068+05:30
41	2	5	credit_bureau	\N	\N	GJPPM****Q	failed	{"message": "'>=' not supported between instances of 'str' and 'int'"}	'>=' not supported between instances of 'str' and 'int'	25.00	102	bharat_verify	\N	2026-10-12 18:13:06.909432+05:30	2026-10-12 12:43:08.052504+05:30
22	2	5	gstin	\N	\N	27ABCDE1234F51Z	failed	{"message": "BharatEVerify 404: {'message': 'The route api/v1/gstin-verify could not be found.', 'exception': 'Symfony\\\\\\\\Component\\\\\\\\HttpKernel\\\\\\\\Exception\\\\\\\\NotFoundHttpException', 'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\AbstractRouteCollection.php', 'line': 44, 'trace': [{'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\RouteCollection.php', 'line': 162, 'function': 'handleMatchedRoute', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\AbstractRouteCollection', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\Router.php', 'line': 761, 'function': 'match', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\RouteCollection', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\Router.php', 'line': 748, 'function': 'findRoute', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\Router', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\Router.php', 'line': 737, 'function': 'dispatchToRoute', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\Router', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel.php', 'line': 200, 'function': 'dispatch', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\Router', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 144, 'function': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TransformsRequest.php', 'line': 21, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\ConvertEmptyStringsToNull.php', 'line': 31, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TransformsRequest', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\ConvertEmptyStringsToNull', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TransformsRequest.php', 'line': 21, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TrimStrings.php', 'line': 40, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TransformsRequest', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TrimStrings', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\ValidatePostSize.php', 'line': 27, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\ValidatePostSize', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\PreventRequestsDuringMaintenance.php', 'line': 99, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\PreventRequestsDuringMaintenance', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\HandleCors.php', 'line': 62, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\HandleCors', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TrustProxies.php', 'line': 39, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TrustProxies', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 119, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel.php', 'line': 175, 'function': 'then', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel.php', 'line': 144, 'function': 'sendRequestThroughRouter', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\public\\\\\\\\index.php', 'line': 51, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\resources\\\\\\\\server.php', 'line': 16, 'function': 'require_once'}]}"}	BharatEVerify 404: {'message': 'The route api/v1/gstin-verify could not be found.', 'exception': 'Symfony\\\\Component\\\\HttpKernel\\\\Exception\\\\NotFoundHttpException', 'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Routing\\\\AbstractRouteCollection.php', 'line': 44, 'trace': [{'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Routing\\\\RouteCollection.php', 'line': 162, 'function': 'handleMatchedRoute', 'class': 'Illuminate\\\\Routing\\\\AbstractRouteCollection', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Routing\\\\Router.php', 'line': 761, 'function': 'match', 'class': 'Illuminate\\\\Routing\\\\RouteCollection', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Routing\\\\Router.php', 'line': 748, 'function': 'findRoute', 'class': 'Illuminate\\\\Routing\\\\Router', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Routing\\\\Router.php', 'line': 737, 'function': 'dispatchToRoute', 'class': 'Illuminate\\\\Routing\\\\Router', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Kernel.php', 'line': 200, 'function': 'dispatch', 'class': 'Illuminate\\\\Routing\\\\Router', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 144, 'function': 'Illuminate\\\\Foundation\\\\Http\\\\{closure}', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\TransformsRequest.php', 'line': 21, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\ConvertEmptyStringsToNull.php', 'line': 31, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\TransformsRequest', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\ConvertEmptyStringsToNull', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\TransformsRequest.php', 'line': 21, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\TrimStrings.php', 'line': 40, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\TransformsRequest', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\TrimStrings', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\ValidatePostSize.php', 'line': 27, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\ValidatePostSize', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\PreventRequestsDuringMaintenance.php', 'line': 99, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\PreventRequestsDuringMaintenance', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Http\\\\Middleware\\\\HandleCors.php', 'line': 62, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\Http\\\\Middleware\\\\HandleCors', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Http\\\\Middleware\\\\TrustProxies.php', 'line': 39, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\Http\\\\Middleware\\\\TrustProxies', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 119, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Kernel.php', 'line': 175, 'function': 'then', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Kernel.php', 'line': 144, 'function': 'sendRequestThroughRouter', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\public\\\\index.php', 'line': 51, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\resources\\\\server.php', 'line': 16, 'function': 'require_once'}]}	8.00	30	bharat_verify	\N	2026-10-12 16:38:11.67753+05:30	2026-10-12 11:08:12.527448+05:30
23	2	5	gstin	\N	\N	27ABCDE1234F51Z	failed	{"message": "BharatEVerify 404: {'message': 'The route api/v1/gstin-verify could not be found.', 'exception': 'Symfony\\\\\\\\Component\\\\\\\\HttpKernel\\\\\\\\Exception\\\\\\\\NotFoundHttpException', 'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\AbstractRouteCollection.php', 'line': 44, 'trace': [{'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\RouteCollection.php', 'line': 162, 'function': 'handleMatchedRoute', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\AbstractRouteCollection', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\Router.php', 'line': 761, 'function': 'match', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\RouteCollection', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\Router.php', 'line': 748, 'function': 'findRoute', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\Router', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\Router.php', 'line': 737, 'function': 'dispatchToRoute', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\Router', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel.php', 'line': 200, 'function': 'dispatch', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\Router', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 144, 'function': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TransformsRequest.php', 'line': 21, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\ConvertEmptyStringsToNull.php', 'line': 31, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TransformsRequest', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\ConvertEmptyStringsToNull', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TransformsRequest.php', 'line': 21, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TrimStrings.php', 'line': 40, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TransformsRequest', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TrimStrings', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\ValidatePostSize.php', 'line': 27, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\ValidatePostSize', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\PreventRequestsDuringMaintenance.php', 'line': 99, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\PreventRequestsDuringMaintenance', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\HandleCors.php', 'line': 62, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\HandleCors', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TrustProxies.php', 'line': 39, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TrustProxies', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 119, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel.php', 'line': 175, 'function': 'then', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel.php', 'line': 144, 'function': 'sendRequestThroughRouter', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\public\\\\\\\\index.php', 'line': 51, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\resources\\\\\\\\server.php', 'line': 16, 'function': 'require_once'}]}"}	BharatEVerify 404: {'message': 'The route api/v1/gstin-verify could not be found.', 'exception': 'Symfony\\\\Component\\\\HttpKernel\\\\Exception\\\\NotFoundHttpException', 'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Routing\\\\AbstractRouteCollection.php', 'line': 44, 'trace': [{'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Routing\\\\RouteCollection.php', 'line': 162, 'function': 'handleMatchedRoute', 'class': 'Illuminate\\\\Routing\\\\AbstractRouteCollection', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Routing\\\\Router.php', 'line': 761, 'function': 'match', 'class': 'Illuminate\\\\Routing\\\\RouteCollection', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Routing\\\\Router.php', 'line': 748, 'function': 'findRoute', 'class': 'Illuminate\\\\Routing\\\\Router', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Routing\\\\Router.php', 'line': 737, 'function': 'dispatchToRoute', 'class': 'Illuminate\\\\Routing\\\\Router', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Kernel.php', 'line': 200, 'function': 'dispatch', 'class': 'Illuminate\\\\Routing\\\\Router', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 144, 'function': 'Illuminate\\\\Foundation\\\\Http\\\\{closure}', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\TransformsRequest.php', 'line': 21, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\ConvertEmptyStringsToNull.php', 'line': 31, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\TransformsRequest', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\ConvertEmptyStringsToNull', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\TransformsRequest.php', 'line': 21, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\TrimStrings.php', 'line': 40, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\TransformsRequest', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\TrimStrings', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\ValidatePostSize.php', 'line': 27, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\ValidatePostSize', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\PreventRequestsDuringMaintenance.php', 'line': 99, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\PreventRequestsDuringMaintenance', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Http\\\\Middleware\\\\HandleCors.php', 'line': 62, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\Http\\\\Middleware\\\\HandleCors', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Http\\\\Middleware\\\\TrustProxies.php', 'line': 39, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\Http\\\\Middleware\\\\TrustProxies', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 119, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Kernel.php', 'line': 175, 'function': 'then', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Kernel.php', 'line': 144, 'function': 'sendRequestThroughRouter', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\public\\\\index.php', 'line': 51, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\resources\\\\server.php', 'line': 16, 'function': 'require_once'}]}	8.00	34	bharat_verify	\N	2026-10-12 16:38:26.080299+05:30	2026-10-12 11:08:26.779601+05:30
24	2	5	gstin	\N	\N	27ABCDE1234F51Z	failed	{"message": "BharatEVerify 404: {'message': 'The route api/v1/gstin-verify could not be found.', 'exception': 'Symfony\\\\\\\\Component\\\\\\\\HttpKernel\\\\\\\\Exception\\\\\\\\NotFoundHttpException', 'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\AbstractRouteCollection.php', 'line': 44, 'trace': [{'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\RouteCollection.php', 'line': 162, 'function': 'handleMatchedRoute', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\AbstractRouteCollection', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\Router.php', 'line': 761, 'function': 'match', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\RouteCollection', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\Router.php', 'line': 748, 'function': 'findRoute', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\Router', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\Router.php', 'line': 737, 'function': 'dispatchToRoute', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\Router', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel.php', 'line': 200, 'function': 'dispatch', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\Router', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 144, 'function': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TransformsRequest.php', 'line': 21, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\ConvertEmptyStringsToNull.php', 'line': 31, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TransformsRequest', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\ConvertEmptyStringsToNull', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TransformsRequest.php', 'line': 21, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TrimStrings.php', 'line': 40, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TransformsRequest', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TrimStrings', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\ValidatePostSize.php', 'line': 27, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\ValidatePostSize', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\PreventRequestsDuringMaintenance.php', 'line': 99, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\PreventRequestsDuringMaintenance', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\HandleCors.php', 'line': 62, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\HandleCors', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TrustProxies.php', 'line': 39, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TrustProxies', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 119, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel.php', 'line': 175, 'function': 'then', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel.php', 'line': 144, 'function': 'sendRequestThroughRouter', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\public\\\\\\\\index.php', 'line': 51, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\resources\\\\\\\\server.php', 'line': 16, 'function': 'require_once'}]}"}	BharatEVerify 404: {'message': 'The route api/v1/gstin-verify could not be found.', 'exception': 'Symfony\\\\Component\\\\HttpKernel\\\\Exception\\\\NotFoundHttpException', 'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Routing\\\\AbstractRouteCollection.php', 'line': 44, 'trace': [{'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Routing\\\\RouteCollection.php', 'line': 162, 'function': 'handleMatchedRoute', 'class': 'Illuminate\\\\Routing\\\\AbstractRouteCollection', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Routing\\\\Router.php', 'line': 761, 'function': 'match', 'class': 'Illuminate\\\\Routing\\\\RouteCollection', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Routing\\\\Router.php', 'line': 748, 'function': 'findRoute', 'class': 'Illuminate\\\\Routing\\\\Router', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Routing\\\\Router.php', 'line': 737, 'function': 'dispatchToRoute', 'class': 'Illuminate\\\\Routing\\\\Router', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Kernel.php', 'line': 200, 'function': 'dispatch', 'class': 'Illuminate\\\\Routing\\\\Router', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 144, 'function': 'Illuminate\\\\Foundation\\\\Http\\\\{closure}', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\TransformsRequest.php', 'line': 21, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\ConvertEmptyStringsToNull.php', 'line': 31, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\TransformsRequest', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\ConvertEmptyStringsToNull', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\TransformsRequest.php', 'line': 21, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\TrimStrings.php', 'line': 40, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\TransformsRequest', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\TrimStrings', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\ValidatePostSize.php', 'line': 27, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\ValidatePostSize', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\PreventRequestsDuringMaintenance.php', 'line': 99, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\PreventRequestsDuringMaintenance', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Http\\\\Middleware\\\\HandleCors.php', 'line': 62, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\Http\\\\Middleware\\\\HandleCors', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Http\\\\Middleware\\\\TrustProxies.php', 'line': 39, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\Http\\\\Middleware\\\\TrustProxies', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 119, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Kernel.php', 'line': 175, 'function': 'then', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Kernel.php', 'line': 144, 'function': 'sendRequestThroughRouter', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\public\\\\index.php', 'line': 51, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\resources\\\\server.php', 'line': 16, 'function': 'require_once'}]}	8.00	38	bharat_verify	\N	2026-10-12 16:38:37.415491+05:30	2026-10-12 11:08:37.776617+05:30
25	2	5	gstin	\N	\N	27ABCDE1234F51Z	failed	{"message": "BharatEVerify 422: {'status': False, 'message': 'Required field missing.', 'errors': {'gst_number': ['The gst number field is required.']}}"}	BharatEVerify 422: {'status': False, 'message': 'Required field missing.', 'errors': {'gst_number': ['The gst number field is required.']}}	8.00	42	bharat_verify	\N	2026-10-12 16:42:58.734064+05:30	2026-10-12 11:12:59.497154+05:30
26	2	5	gstin	\N	\N	27ABCDE1234F1Z5	failed	{"message": "BharatEVerify 404: {'message': 'The route api/v1/gstin-verify could not be found.', 'exception': 'Symfony\\\\\\\\Component\\\\\\\\HttpKernel\\\\\\\\Exception\\\\\\\\NotFoundHttpException', 'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\AbstractRouteCollection.php', 'line': 44, 'trace': [{'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\RouteCollection.php', 'line': 162, 'function': 'handleMatchedRoute', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\AbstractRouteCollection', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\Router.php', 'line': 761, 'function': 'match', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\RouteCollection', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\Router.php', 'line': 748, 'function': 'findRoute', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\Router', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\Router.php', 'line': 737, 'function': 'dispatchToRoute', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\Router', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel.php', 'line': 200, 'function': 'dispatch', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\Router', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 144, 'function': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TransformsRequest.php', 'line': 21, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\ConvertEmptyStringsToNull.php', 'line': 31, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TransformsRequest', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\ConvertEmptyStringsToNull', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TransformsRequest.php', 'line': 21, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TrimStrings.php', 'line': 40, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TransformsRequest', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TrimStrings', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\ValidatePostSize.php', 'line': 27, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\ValidatePostSize', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\PreventRequestsDuringMaintenance.php', 'line': 99, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\PreventRequestsDuringMaintenance', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\HandleCors.php', 'line': 62, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\HandleCors', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TrustProxies.php', 'line': 39, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TrustProxies', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 119, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel.php', 'line': 175, 'function': 'then', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel.php', 'line': 144, 'function': 'sendRequestThroughRouter', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\public\\\\\\\\index.php', 'line': 51, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\resources\\\\\\\\server.php', 'line': 16, 'function': 'require_once'}]}"}	BharatEVerify 404: {'message': 'The route api/v1/gstin-verify could not be found.', 'exception': 'Symfony\\\\Component\\\\HttpKernel\\\\Exception\\\\NotFoundHttpException', 'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Routing\\\\AbstractRouteCollection.php', 'line': 44, 'trace': [{'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Routing\\\\RouteCollection.php', 'line': 162, 'function': 'handleMatchedRoute', 'class': 'Illuminate\\\\Routing\\\\AbstractRouteCollection', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Routing\\\\Router.php', 'line': 761, 'function': 'match', 'class': 'Illuminate\\\\Routing\\\\RouteCollection', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Routing\\\\Router.php', 'line': 748, 'function': 'findRoute', 'class': 'Illuminate\\\\Routing\\\\Router', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Routing\\\\Router.php', 'line': 737, 'function': 'dispatchToRoute', 'class': 'Illuminate\\\\Routing\\\\Router', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Kernel.php', 'line': 200, 'function': 'dispatch', 'class': 'Illuminate\\\\Routing\\\\Router', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 144, 'function': 'Illuminate\\\\Foundation\\\\Http\\\\{closure}', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\TransformsRequest.php', 'line': 21, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\ConvertEmptyStringsToNull.php', 'line': 31, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\TransformsRequest', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\ConvertEmptyStringsToNull', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\TransformsRequest.php', 'line': 21, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\TrimStrings.php', 'line': 40, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\TransformsRequest', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\TrimStrings', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\ValidatePostSize.php', 'line': 27, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\ValidatePostSize', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\PreventRequestsDuringMaintenance.php', 'line': 99, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\PreventRequestsDuringMaintenance', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Http\\\\Middleware\\\\HandleCors.php', 'line': 62, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\Http\\\\Middleware\\\\HandleCors', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Http\\\\Middleware\\\\TrustProxies.php', 'line': 39, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\Http\\\\Middleware\\\\TrustProxies', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 119, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Kernel.php', 'line': 175, 'function': 'then', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Kernel.php', 'line': 144, 'function': 'sendRequestThroughRouter', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\public\\\\index.php', 'line': 51, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\resources\\\\server.php', 'line': 16, 'function': 'require_once'}]}	8.00	46	bharat_verify	\N	2026-10-12 17:08:12.353505+05:30	2026-10-12 11:38:13.02276+05:30
42	2	5	credit_bureau	\N	\N	GJPPM****Q	success	{"pan": "GJPPM****Q", "name": "Pallavi Mishra", "valid": true, "message": "Bureau report fetched successfully.", "score_band": "Good", "report_date": "2026-10-12T12:46:55.161505", "status_code": "SU01", "credit_score": 742, "raw_response": {"dob": "1990-05-12", "score": "742", "pincode": "110001", "pdf_report_url": "https://sandbox-api.trusthub.in/bureau-report/sample.pdf"}, "mobile_masked": "XXXXXX1527"}	\N	25.00	106	bharat_verify	\N	2026-10-12 18:16:54.540927+05:30	2026-10-12 12:46:55.161693+05:30
27	2	5	gstin	\N	\N	27ABCDE1234F1Z5	failed	{"message": "BharatEVerify 404: {'message': 'The route api/v1/gstin-verify could not be found.', 'exception': 'Symfony\\\\\\\\Component\\\\\\\\HttpKernel\\\\\\\\Exception\\\\\\\\NotFoundHttpException', 'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\AbstractRouteCollection.php', 'line': 44, 'trace': [{'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\RouteCollection.php', 'line': 162, 'function': 'handleMatchedRoute', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\AbstractRouteCollection', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\Router.php', 'line': 761, 'function': 'match', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\RouteCollection', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\Router.php', 'line': 748, 'function': 'findRoute', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\Router', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\Router.php', 'line': 737, 'function': 'dispatchToRoute', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\Router', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel.php', 'line': 200, 'function': 'dispatch', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\Router', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 144, 'function': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TransformsRequest.php', 'line': 21, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\ConvertEmptyStringsToNull.php', 'line': 31, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TransformsRequest', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\ConvertEmptyStringsToNull', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TransformsRequest.php', 'line': 21, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TrimStrings.php', 'line': 40, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TransformsRequest', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TrimStrings', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\ValidatePostSize.php', 'line': 27, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\ValidatePostSize', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\PreventRequestsDuringMaintenance.php', 'line': 99, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\PreventRequestsDuringMaintenance', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\HandleCors.php', 'line': 62, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\HandleCors', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TrustProxies.php', 'line': 39, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TrustProxies', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 119, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel.php', 'line': 175, 'function': 'then', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel.php', 'line': 144, 'function': 'sendRequestThroughRouter', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\public\\\\\\\\index.php', 'line': 51, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\resources\\\\\\\\server.php', 'line': 16, 'function': 'require_once'}]}"}	BharatEVerify 404: {'message': 'The route api/v1/gstin-verify could not be found.', 'exception': 'Symfony\\\\Component\\\\HttpKernel\\\\Exception\\\\NotFoundHttpException', 'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Routing\\\\AbstractRouteCollection.php', 'line': 44, 'trace': [{'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Routing\\\\RouteCollection.php', 'line': 162, 'function': 'handleMatchedRoute', 'class': 'Illuminate\\\\Routing\\\\AbstractRouteCollection', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Routing\\\\Router.php', 'line': 761, 'function': 'match', 'class': 'Illuminate\\\\Routing\\\\RouteCollection', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Routing\\\\Router.php', 'line': 748, 'function': 'findRoute', 'class': 'Illuminate\\\\Routing\\\\Router', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Routing\\\\Router.php', 'line': 737, 'function': 'dispatchToRoute', 'class': 'Illuminate\\\\Routing\\\\Router', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Kernel.php', 'line': 200, 'function': 'dispatch', 'class': 'Illuminate\\\\Routing\\\\Router', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 144, 'function': 'Illuminate\\\\Foundation\\\\Http\\\\{closure}', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\TransformsRequest.php', 'line': 21, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\ConvertEmptyStringsToNull.php', 'line': 31, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\TransformsRequest', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\ConvertEmptyStringsToNull', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\TransformsRequest.php', 'line': 21, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\TrimStrings.php', 'line': 40, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\TransformsRequest', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\TrimStrings', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\ValidatePostSize.php', 'line': 27, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\ValidatePostSize', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\PreventRequestsDuringMaintenance.php', 'line': 99, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\PreventRequestsDuringMaintenance', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Http\\\\Middleware\\\\HandleCors.php', 'line': 62, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\Http\\\\Middleware\\\\HandleCors', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Http\\\\Middleware\\\\TrustProxies.php', 'line': 39, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\Http\\\\Middleware\\\\TrustProxies', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 119, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Kernel.php', 'line': 175, 'function': 'then', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Kernel.php', 'line': 144, 'function': 'sendRequestThroughRouter', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\public\\\\index.php', 'line': 51, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\resources\\\\server.php', 'line': 16, 'function': 'require_once'}]}	8.00	50	bharat_verify	\N	2026-10-12 17:09:53.568186+05:30	2026-10-12 11:39:53.929294+05:30
28	2	5	gstin	\N	\N	27ABCDE1234F1Z5	failed	{"message": "BharatEVerify API timeout"}	BharatEVerify API timeout	8.00	54	bharat_verify	\N	2026-10-12 17:16:37.404344+05:30	2026-10-12 11:46:58.529955+05:30
29	2	5	gstin	\N	\N	27ABCDE1234F1Z5	failed	{"message": "BharatEVerify API timeout"}	BharatEVerify API timeout	8.00	58	bharat_verify	\N	2026-10-12 17:17:04.594438+05:30	2026-10-12 11:47:25.660271+05:30
30	2	5	gstin	\N	\N	27ABCDE1234F1Z5	failed	{"message": "BharatEVerify API timeout"}	BharatEVerify API timeout	8.00	62	bharat_verify	\N	2026-10-12 17:18:27.090907+05:30	2026-10-12 11:48:48.151463+05:30
31	2	5	gstin	\N	\N	27ABCDE1234F1Z5	failed	{"message": "BharatEVerify 404: {'message': 'The route api/v1/gstin-verify could not be found.', 'exception': 'Symfony\\\\\\\\Component\\\\\\\\HttpKernel\\\\\\\\Exception\\\\\\\\NotFoundHttpException', 'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\AbstractRouteCollection.php', 'line': 44, 'trace': [{'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\RouteCollection.php', 'line': 162, 'function': 'handleMatchedRoute', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\AbstractRouteCollection', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\Router.php', 'line': 761, 'function': 'match', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\RouteCollection', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\Router.php', 'line': 748, 'function': 'findRoute', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\Router', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Routing\\\\\\\\Router.php', 'line': 737, 'function': 'dispatchToRoute', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\Router', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel.php', 'line': 200, 'function': 'dispatch', 'class': 'Illuminate\\\\\\\\Routing\\\\\\\\Router', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 144, 'function': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TransformsRequest.php', 'line': 21, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\ConvertEmptyStringsToNull.php', 'line': 31, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TransformsRequest', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\ConvertEmptyStringsToNull', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TransformsRequest.php', 'line': 21, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TrimStrings.php', 'line': 40, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TransformsRequest', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TrimStrings', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\ValidatePostSize.php', 'line': 27, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\ValidatePostSize', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\PreventRequestsDuringMaintenance.php', 'line': 99, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\PreventRequestsDuringMaintenance', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\HandleCors.php', 'line': 62, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\HandleCors', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TrustProxies.php', 'line': 39, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Http\\\\\\\\Middleware\\\\\\\\TrustProxies', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline.php', 'line': 119, 'function': 'Illuminate\\\\\\\\Pipeline\\\\\\\\{closure}', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel.php', 'line': 175, 'function': 'then', 'class': 'Illuminate\\\\\\\\Pipeline\\\\\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel.php', 'line': 144, 'function': 'sendRequestThroughRouter', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\public\\\\\\\\index.php', 'line': 51, 'function': 'handle', 'class': 'Illuminate\\\\\\\\Foundation\\\\\\\\Http\\\\\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\\\\\xampp\\\\\\\\htdocs\\\\\\\\api-digiverification-admin\\\\\\\\vendor\\\\\\\\laravel\\\\\\\\framework\\\\\\\\src\\\\\\\\Illuminate\\\\\\\\Foundation\\\\\\\\resources\\\\\\\\server.php', 'line': 16, 'function': 'require_once'}]}"}	BharatEVerify 404: {'message': 'The route api/v1/gstin-verify could not be found.', 'exception': 'Symfony\\\\Component\\\\HttpKernel\\\\Exception\\\\NotFoundHttpException', 'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Routing\\\\AbstractRouteCollection.php', 'line': 44, 'trace': [{'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Routing\\\\RouteCollection.php', 'line': 162, 'function': 'handleMatchedRoute', 'class': 'Illuminate\\\\Routing\\\\AbstractRouteCollection', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Routing\\\\Router.php', 'line': 761, 'function': 'match', 'class': 'Illuminate\\\\Routing\\\\RouteCollection', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Routing\\\\Router.php', 'line': 748, 'function': 'findRoute', 'class': 'Illuminate\\\\Routing\\\\Router', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Routing\\\\Router.php', 'line': 737, 'function': 'dispatchToRoute', 'class': 'Illuminate\\\\Routing\\\\Router', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Kernel.php', 'line': 200, 'function': 'dispatch', 'class': 'Illuminate\\\\Routing\\\\Router', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 144, 'function': 'Illuminate\\\\Foundation\\\\Http\\\\{closure}', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\TransformsRequest.php', 'line': 21, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\ConvertEmptyStringsToNull.php', 'line': 31, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\TransformsRequest', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\ConvertEmptyStringsToNull', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\TransformsRequest.php', 'line': 21, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\TrimStrings.php', 'line': 40, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\TransformsRequest', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\TrimStrings', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\ValidatePostSize.php', 'line': 27, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\ValidatePostSize', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\PreventRequestsDuringMaintenance.php', 'line': 99, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Middleware\\\\PreventRequestsDuringMaintenance', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Http\\\\Middleware\\\\HandleCors.php', 'line': 62, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\Http\\\\Middleware\\\\HandleCors', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Http\\\\Middleware\\\\TrustProxies.php', 'line': 39, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 183, 'function': 'handle', 'class': 'Illuminate\\\\Http\\\\Middleware\\\\TrustProxies', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Pipeline\\\\Pipeline.php', 'line': 119, 'function': 'Illuminate\\\\Pipeline\\\\{closure}', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Kernel.php', 'line': 175, 'function': 'then', 'class': 'Illuminate\\\\Pipeline\\\\Pipeline', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Http\\\\Kernel.php', 'line': 144, 'function': 'sendRequestThroughRouter', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\public\\\\index.php', 'line': 51, 'function': 'handle', 'class': 'Illuminate\\\\Foundation\\\\Http\\\\Kernel', 'type': '->'}, {'file': 'C:\\\\xampp\\\\htdocs\\\\api-digiverification-admin\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\resources\\\\server.php', 'line': 16, 'function': 'require_once'}]}	8.00	66	bharat_verify	\N	2026-10-12 17:21:45.678274+05:30	2026-10-12 11:51:46.29969+05:30
32	2	5	gstin	\N	\N	27ABCDE1234F1Z5	failed	{"message": "BharatEVerify 403: {'status': False, 'status_code': 'PL001', 'message': 'Plan not set, contact to support..'}"}	BharatEVerify 403: {'status': False, 'status_code': 'PL001', 'message': 'Plan not set, contact to support..'}	8.00	70	bharat_verify	\N	2026-10-12 17:22:55.539368+05:30	2026-10-12 11:52:56.035414+05:30
33	2	5	gstin	\N	\N	27ABCDE1234F1Z5	success	{"gstin": "27ABCDE1234F1Z5", "valid": true, "status": null, "filings": [], "message": "GST Basic details fetched successfully.", "addresses": [], "legal_name": null, "trade_name": null, "status_code": "SU01", "raw_response": {"goods_service": "", "taxpayerDetails": "", "taxpayerReturnDetails": ""}, "registration_date": null}	\N	8.00	74	bharat_verify	\N	2026-10-12 17:26:38.296787+05:30	2026-10-12 11:56:38.922883+05:30
34	2	5	bank	\N	\N	XXXX9012	failed	{"message": "BharatEVerify 422: {'status': False, 'message': 'Required field missing.', 'errors': {'ifsc_code': ['The ifsc code field is required.']}}"}	BharatEVerify 422: {'status': False, 'message': 'Required field missing.', 'errors': {'ifsc_code': ['The ifsc code field is required.']}}	5.00	76	bharat_verify	\N	2026-10-12 17:41:51.023863+05:30	2026-10-12 12:11:52.268639+05:30
35	2	5	bank	\N	\N	XXXX6025	failed	{"message": "BharatEVerify 422: {'status': False, 'message': 'Required field missing.', 'errors': {'ifsc_code': ['The ifsc code field is required.']}}"}	BharatEVerify 422: {'status': False, 'message': 'Required field missing.', 'errors': {'ifsc_code': ['The ifsc code field is required.']}}	5.00	80	bharat_verify	\N	2026-10-12 17:46:15.053676+05:30	2026-10-12 12:16:15.866596+05:30
36	2	5	bank	\N	\N	XXXX6025	failed	{"message": "BharatEVerify 403: {'status': False, 'message': 'Plan not set, contact to support...'}"}	BharatEVerify 403: {'status': False, 'message': 'Plan not set, contact to support...'}	5.00	84	bharat_verify	\N	2026-10-12 17:48:17.037122+05:30	2026-10-12 12:18:17.676188+05:30
37	2	5	bank	\N	\N	XXXX6025	failed	{"valid": false, "reason": "Bank Account details verified successfully."}	Bank Account details verified successfully.	5.00	88	bharat_verify	\N	2026-10-12 17:50:50.073375+05:30	2026-10-12 12:20:50.705487+05:30
38	2	5	bank	\N	\N	XXXX6025	success	{"valid": true, "branch": null, "bank_name": "Baroda Uttar Pradesh Gramin Bank", "account_exists": true, "beneficiary_name": "VIJAY SINGH"}	\N	5.00	92	bharat_verify	\N	2026-10-12 17:55:18.785756+05:30	2026-10-12 12:25:19.505+05:30
39	2	5	credit_bureau	\N	\N	GJPPM****Q	failed	{"message": "BharatEVerify 422: {'status': False, 'message': 'Validation failed.', 'errors': {'fullname': ['The fullname field is required.'], 'consent': ['The consent field is required.']}}"}	BharatEVerify 422: {'status': False, 'message': 'Validation failed.', 'errors': {'fullname': ['The fullname field is required.'], 'consent': ['The consent field is required.']}}	25.00	94	bharat_verify	\N	2026-10-12 17:58:43.032866+05:30	2026-10-12 12:28:43.801411+05:30
40	2	5	credit_bureau	\N	\N	GJPPM****Q	failed	{"message": "BharatEVerify 403: {'status': False, 'status_code': 'PL001', 'message': 'Package not found for this service.'}"}	BharatEVerify 403: {'status': False, 'status_code': 'PL001', 'message': 'Package not found for this service.'}	25.00	98	bharat_verify	\N	2026-10-12 18:12:03.643843+05:30	2026-10-12 12:42:04.445325+05:30
\.


--
-- TOC entry 6700 (class 0 OID 18658)
-- Dependencies: 294
-- Data for Name: verifications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.verifications (id, record_id, kind, status, provider, score, identifier_masked, subject_name, error, created_at) FROM stdin;
\.


--
-- TOC entry 6787 (class 0 OID 20577)
-- Dependencies: 381
-- Data for Name: wallet_transactions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.wallet_transactions (id, tenant_id, from_user_id, to_user_id, amount, transaction_type, balance_after, reference_type, reference_id, notes, created_at) FROM stdin;
1	2	1	5	20000.00	allocate	20000.00	\N	\N	\N	2026-10-12 12:17:57.564671+05:30
2	2	5	5	10.00	spend	19990.00	pan	1	pan verification	2026-10-12 12:24:01.958216+05:30
3	2	5	5	10.00	spend	19980.00	pan	2	pan verification	2026-10-12 12:24:34.537955+05:30
4	2	5	5	10.00	spend	19970.00	pan	3	pan verification	2026-10-12 12:49:26.472992+05:30
5	2	5	5	10.00	spend	19960.00	pan	4	pan verification	2026-10-12 12:56:56.974416+05:30
6	2	5	5	10.00	spend	19950.00	pan	5	pan verification	2026-10-12 13:03:34.74065+05:30
7	2	5	5	10.00	spend	19940.00	pan	6	pan verification	2026-10-12 13:04:07.615844+05:30
8	2	5	5	10.00	spend	19930.00	pan	7	pan verification	2026-10-12 13:12:46.853308+05:30
9	2	5	5	10.00	spend	19920.00	pan	8	pan verification	2026-10-12 13:13:07.784881+05:30
10	2	5	5	10.00	spend	19910.00	pan	9	pan verification	2026-10-12 13:31:20.556157+05:30
11	2	5	5	10.00	spend	19900.00	pan	10	pan verification	2026-10-12 14:56:33.005946+05:30
12	2	5	5	15.00	spend	19885.00	aadhaar	11	aadhaar verification	2026-10-12 15:02:10.94443+05:30
13	2	5	5	15.00	spend	19870.00	aadhaar	12	aadhaar verification	2026-10-12 15:05:07.583361+05:30
14	2	5	5	15.00	spend	19855.00	aadhaar	13	aadhaar verification	2026-10-12 15:06:11.737088+05:30
15	2	5	5	15.00	spend	19840.00	aadhaar	14	aadhaar verification	2026-10-12 15:14:24.620179+05:30
16	2	5	5	15.00	refund	19855.00	aadhaar	14	Refund: 'NoneType' object has no attribute 'get'	2026-10-12 15:14:24.620179+05:30
17	2	5	5	10.00	spend	19845.00	pan	15	pan verification	2026-10-12 15:21:35.051003+05:30
18	2	5	5	10.00	refund	19855.00	pan	15	Refund: BharatEVerify 422: {'status': False, 'message': 'Required field missing.', 'erro	2026-10-12 15:21:35.051003+05:30
19	2	5	5	15.00	spend	19840.00	aadhaar	16	aadhaar verification	2026-10-12 15:22:28.39227+05:30
30	2	5	5	8.00	spend	19832.00	gstin	22	gstin verification	2026-10-12 16:38:11.67753+05:30
31	\N	1	1	8.00	spend	80000.00	gstin	22	Platform tracking — pallavi.digizene@gmail.com used gstin	2026-10-12 16:38:11.67753+05:30
32	2	5	5	8.00	refund	19840.00	gstin	22	Refund: BharatEVerify 404: {'message': 'The route api/v1/gstin-verify could not be found	2026-10-12 16:38:11.67753+05:30
33	\N	1	1	8.00	refund	80000.00	gstin	22	Platform refund — pallavi.digizene@gmail.com	2026-10-12 16:38:11.67753+05:30
34	2	5	5	8.00	spend	19832.00	gstin	23	gstin verification	2026-10-12 16:38:26.080299+05:30
35	\N	1	1	8.00	spend	80000.00	gstin	23	Platform tracking — pallavi.digizene@gmail.com used gstin	2026-10-12 16:38:26.080299+05:30
36	2	5	5	8.00	refund	19840.00	gstin	23	Refund: BharatEVerify 404: {'message': 'The route api/v1/gstin-verify could not be found	2026-10-12 16:38:26.080299+05:30
37	\N	1	1	8.00	refund	80000.00	gstin	23	Platform refund — pallavi.digizene@gmail.com	2026-10-12 16:38:26.080299+05:30
38	2	5	5	8.00	spend	19832.00	gstin	24	gstin verification	2026-10-12 16:38:37.415491+05:30
39	\N	1	1	8.00	spend	80000.00	gstin	24	Platform tracking — pallavi.digizene@gmail.com used gstin	2026-10-12 16:38:37.415491+05:30
40	2	5	5	8.00	refund	19840.00	gstin	24	Refund: BharatEVerify 404: {'message': 'The route api/v1/gstin-verify could not be found	2026-10-12 16:38:37.415491+05:30
41	\N	1	1	8.00	refund	80000.00	gstin	24	Platform refund — pallavi.digizene@gmail.com	2026-10-12 16:38:37.415491+05:30
42	2	5	5	8.00	spend	19832.00	gstin	25	gstin verification	2026-10-12 16:42:58.734064+05:30
43	\N	1	1	8.00	spend	80000.00	gstin	25	Platform tracking — pallavi.digizene@gmail.com used gstin	2026-10-12 16:42:58.734064+05:30
44	2	5	5	8.00	refund	19840.00	gstin	25	Refund: BharatEVerify 422: {'status': False, 'message': 'Required field missing.', 'erro	2026-10-12 16:42:58.734064+05:30
45	\N	1	1	8.00	refund	80000.00	gstin	25	Platform refund — pallavi.digizene@gmail.com	2026-10-12 16:42:58.734064+05:30
46	2	5	5	8.00	spend	19832.00	gstin	26	gstin verification	2026-10-12 17:08:12.353505+05:30
47	\N	1	1	8.00	spend	80000.00	gstin	26	Platform tracking — pallavi.digizene@gmail.com used gstin	2026-10-12 17:08:12.353505+05:30
48	2	5	5	8.00	refund	19840.00	gstin	26	Refund: BharatEVerify 404: {'message': 'The route api/v1/gstin-verify could not be found	2026-10-12 17:08:12.353505+05:30
49	\N	1	1	8.00	refund	80000.00	gstin	26	Platform refund — pallavi.digizene@gmail.com	2026-10-12 17:08:12.353505+05:30
50	2	5	5	8.00	spend	19832.00	gstin	27	gstin verification	2026-10-12 17:09:53.568186+05:30
51	\N	1	1	8.00	spend	80000.00	gstin	27	Platform tracking — pallavi.digizene@gmail.com used gstin	2026-10-12 17:09:53.568186+05:30
52	2	5	5	8.00	refund	19840.00	gstin	27	Refund: BharatEVerify 404: {'message': 'The route api/v1/gstin-verify could not be found	2026-10-12 17:09:53.568186+05:30
53	\N	1	1	8.00	refund	80000.00	gstin	27	Platform refund — pallavi.digizene@gmail.com	2026-10-12 17:09:53.568186+05:30
54	2	5	5	8.00	spend	19832.00	gstin	28	gstin verification	2026-10-12 17:16:37.404344+05:30
55	\N	1	1	8.00	spend	80000.00	gstin	28	Platform tracking — pallavi.digizene@gmail.com used gstin	2026-10-12 17:16:37.404344+05:30
56	2	5	5	8.00	refund	19840.00	gstin	28	Refund: BharatEVerify API timeout	2026-10-12 17:16:37.404344+05:30
57	\N	1	1	8.00	refund	80000.00	gstin	28	Platform refund — pallavi.digizene@gmail.com	2026-10-12 17:16:37.404344+05:30
58	2	5	5	8.00	spend	19832.00	gstin	29	gstin verification	2026-10-12 17:17:04.594438+05:30
59	\N	1	1	8.00	spend	80000.00	gstin	29	Platform tracking — pallavi.digizene@gmail.com used gstin	2026-10-12 17:17:04.594438+05:30
60	2	5	5	8.00	refund	19840.00	gstin	29	Refund: BharatEVerify API timeout	2026-10-12 17:17:04.594438+05:30
61	\N	1	1	8.00	refund	80000.00	gstin	29	Platform refund — pallavi.digizene@gmail.com	2026-10-12 17:17:04.594438+05:30
62	2	5	5	8.00	spend	19832.00	gstin	30	gstin verification	2026-10-12 17:18:27.090907+05:30
63	\N	1	1	8.00	spend	80000.00	gstin	30	Platform tracking — pallavi.digizene@gmail.com used gstin	2026-10-12 17:18:27.090907+05:30
64	2	5	5	8.00	refund	19840.00	gstin	30	Refund: BharatEVerify API timeout	2026-10-12 17:18:27.090907+05:30
65	\N	1	1	8.00	refund	80000.00	gstin	30	Platform refund — pallavi.digizene@gmail.com	2026-10-12 17:18:27.090907+05:30
66	2	5	5	8.00	spend	19832.00	gstin	31	gstin verification	2026-10-12 17:21:45.678274+05:30
67	\N	1	1	8.00	spend	80000.00	gstin	31	Platform tracking — pallavi.digizene@gmail.com used gstin	2026-10-12 17:21:45.678274+05:30
68	2	5	5	8.00	refund	19840.00	gstin	31	Refund: BharatEVerify 404: {'message': 'The route api/v1/gstin-verify could not be found	2026-10-12 17:21:45.678274+05:30
69	\N	1	1	8.00	refund	80000.00	gstin	31	Platform refund — pallavi.digizene@gmail.com	2026-10-12 17:21:45.678274+05:30
70	2	5	5	8.00	spend	19832.00	gstin	32	gstin verification	2026-10-12 17:22:55.539368+05:30
71	\N	1	1	8.00	spend	80000.00	gstin	32	Platform tracking — pallavi.digizene@gmail.com used gstin	2026-10-12 17:22:55.539368+05:30
72	2	5	5	8.00	refund	19840.00	gstin	32	Refund: BharatEVerify 403: {'status': False, 'status_code': 'PL001', 'message': 'Plan no	2026-10-12 17:22:55.539368+05:30
73	\N	1	1	8.00	refund	80000.00	gstin	32	Platform refund — pallavi.digizene@gmail.com	2026-10-12 17:22:55.539368+05:30
74	2	5	5	8.00	spend	19832.00	gstin	33	gstin verification	2026-10-12 17:26:38.296787+05:30
75	\N	1	1	8.00	spend	80000.00	gstin	33	Platform tracking — pallavi.digizene@gmail.com used gstin	2026-10-12 17:26:38.296787+05:30
76	2	5	5	5.00	spend	19827.00	bank	34	bank verification	2026-10-12 17:41:51.023863+05:30
77	\N	1	1	5.00	spend	80000.00	bank	34	Platform tracking — pallavi.digizene@gmail.com used bank	2026-10-12 17:41:51.023863+05:30
78	2	5	5	5.00	refund	19832.00	bank	34	Refund: BharatEVerify 422: {'status': False, 'message': 'Required field missing.', 'erro	2026-10-12 17:41:51.023863+05:30
79	\N	1	1	5.00	refund	80000.00	bank	34	Platform refund — pallavi.digizene@gmail.com	2026-10-12 17:41:51.023863+05:30
80	2	5	5	5.00	spend	19827.00	bank	35	bank verification	2026-10-12 17:46:15.053676+05:30
81	\N	1	1	5.00	spend	80000.00	bank	35	Platform tracking — pallavi.digizene@gmail.com used bank	2026-10-12 17:46:15.053676+05:30
82	2	5	5	5.00	refund	19832.00	bank	35	Refund: BharatEVerify 422: {'status': False, 'message': 'Required field missing.', 'erro	2026-10-12 17:46:15.053676+05:30
83	\N	1	1	5.00	refund	80000.00	bank	35	Platform refund — pallavi.digizene@gmail.com	2026-10-12 17:46:15.053676+05:30
84	2	5	5	5.00	spend	19827.00	bank	36	bank verification	2026-10-12 17:48:17.037122+05:30
85	\N	1	1	5.00	spend	80000.00	bank	36	Platform tracking — pallavi.digizene@gmail.com used bank	2026-10-12 17:48:17.037122+05:30
86	2	5	5	5.00	refund	19832.00	bank	36	Refund: BharatEVerify 403: {'status': False, 'message': 'Plan not set, contact to suppor	2026-10-12 17:48:17.037122+05:30
87	\N	1	1	5.00	refund	80000.00	bank	36	Platform refund — pallavi.digizene@gmail.com	2026-10-12 17:48:17.037122+05:30
88	2	5	5	5.00	spend	19827.00	bank	37	bank verification	2026-10-12 17:50:50.073375+05:30
89	\N	1	1	5.00	spend	80000.00	bank	37	Platform tracking — pallavi.digizene@gmail.com used bank	2026-10-12 17:50:50.073375+05:30
90	2	5	5	5.00	refund	19832.00	bank	37	Refund: Bank Account details verified successfully.	2026-10-12 17:50:50.073375+05:30
91	\N	1	1	5.00	refund	80000.00	bank	37	Platform refund — pallavi.digizene@gmail.com	2026-10-12 17:50:50.073375+05:30
92	2	5	5	5.00	spend	19827.00	bank	38	bank verification	2026-10-12 17:55:18.785756+05:30
93	\N	1	1	5.00	spend	80000.00	bank	38	Platform tracking — pallavi.digizene@gmail.com used bank	2026-10-12 17:55:18.785756+05:30
94	2	5	5	25.00	spend	19802.00	credit_bureau	39	credit_bureau verification	2026-10-12 17:58:43.032866+05:30
95	\N	1	1	25.00	spend	80000.00	credit_bureau	39	Platform tracking — pallavi.digizene@gmail.com used credit_bureau	2026-10-12 17:58:43.032866+05:30
96	2	5	5	25.00	refund	19827.00	credit_bureau	39	Refund: BharatEVerify 422: {'status': False, 'message': 'Validation failed.', 'errors': 	2026-10-12 17:58:43.032866+05:30
97	\N	1	1	25.00	refund	80000.00	credit_bureau	39	Platform refund — pallavi.digizene@gmail.com	2026-10-12 17:58:43.032866+05:30
98	2	5	5	25.00	spend	19802.00	credit_bureau	40	credit_bureau verification	2026-10-12 18:12:03.643843+05:30
99	\N	1	1	25.00	spend	80000.00	credit_bureau	40	Platform tracking — pallavi.digizene@gmail.com used credit_bureau	2026-10-12 18:12:03.643843+05:30
100	2	5	5	25.00	refund	19827.00	credit_bureau	40	Refund: BharatEVerify 403: {'status': False, 'status_code': 'PL001', 'message': 'Package	2026-10-12 18:12:03.643843+05:30
101	\N	1	1	25.00	refund	80000.00	credit_bureau	40	Platform refund — pallavi.digizene@gmail.com	2026-10-12 18:12:03.643843+05:30
102	2	5	5	25.00	spend	19802.00	credit_bureau	41	credit_bureau verification	2026-10-12 18:13:06.909432+05:30
103	\N	1	1	25.00	spend	80000.00	credit_bureau	41	Platform tracking — pallavi.digizene@gmail.com used credit_bureau	2026-10-12 18:13:06.909432+05:30
104	2	5	5	25.00	refund	19827.00	credit_bureau	41	Refund: '>=' not supported between instances of 'str' and 'int'	2026-10-12 18:13:06.909432+05:30
105	\N	1	1	25.00	refund	80000.00	credit_bureau	41	Platform refund — pallavi.digizene@gmail.com	2026-10-12 18:13:06.909432+05:30
106	2	5	5	25.00	spend	19802.00	credit_bureau	42	credit_bureau verification	2026-10-12 18:16:54.540927+05:30
107	\N	1	1	25.00	spend	80000.00	credit_bureau	42	Platform tracking — pallavi.digizene@gmail.com used credit_bureau	2026-10-12 18:16:54.540927+05:30
\.


--
-- TOC entry 6785 (class 0 OID 20549)
-- Dependencies: 379
-- Data for Name: wallets; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.wallets (id, user_id, tenant_id, balance, allocated, spent, currency, is_active, created_at, updated_at) FROM stdin;
2	2	1	0.00	0.00	0.00	INR	1	2026-10-12 11:21:16.582014+05:30	2026-10-12 11:21:16.582014+05:30
1	1	\N	80000.00	100000.00	198.00	INR	1	2026-10-10 17:34:23.443398+05:30	2026-10-12 18:16:54.540927+05:30
26	5	2	19802.00	20000.00	198.00	INR	1	2026-10-12 12:17:57.564671+05:30	2026-10-12 18:16:54.540927+05:30
\.


--
-- TOC entry 6634 (class 0 OID 16677)
-- Dependencies: 228
-- Data for Name: webhook_events; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.webhook_events (id, tenant_id, event_id, webhook_id, payload, status, attempts, max_attempts, next_retry_at, last_error, response_status, response_body, created_at, updated_at) FROM stdin;
1	2	evt_fo1e_RPUg7EbFiOCf5bQqQ	wh_wGNMULd7f_5C5ezAlYM65Q	{"city": "Noida", "name": "XYZ", "email": "xyz@gmail.com", "phone": "7459270933", "value": "0", "source": "webhook", "company": "property", "country": "India", "message": "I want know about property", "website": "string", "industry": "Real Estate CRM", "priority": "medium", "designation": "Manager", "custom_fields": {"additionalProp1": {}}}	dead_letter	1	0	\N	This Session's transaction has been rolled back due to a previous exception during flush. To begin a new transaction with this Session, first issue Session.rollback(). Original exception was: (psycopg.errors.ForeignKeyViolation) insert or update on table "automation_logs" violates foreign key constraint "automation_logs_rule_id_fkey"\nDETAIL:  Key (rule_id)=(6) is not present in table "automation_rules".\n[SQL: INSERT INTO automation_logs (tenant_id, rule_id, entity_type, entity_id, action_taken, result, error_message) VALUES (%(tenant_id)s::INTEGER, %(rule_id)s::INTEGER, %(entity_type)s::VARCHAR, %(entity_id)s::INTEGER, %(action_taken)s::VARCHAR, %(result)s::VARCHAR, %(error_message)s::VARCHAR) RETURNING automation_logs.id, automation_logs.executed_at]\n[parameters: {'tenant_id': 2, 'rule_id': 6, 'entity_type': 'lead', 'entity_id': 16, 'action_taken': 'assign', 'result': 'success', 'error_message': None}]\n(Background on this error at: https://sqlalche.me/e/20/gkpj) (Background on this error at: https://sqlalche.me/e/20/7s2a)	\N	\N	2026-10-05 12:56:55.354251	2026-10-05 12:56:56.060159
\.


--
-- TOC entry 6632 (class 0 OID 16656)
-- Dependencies: 226
-- Data for Name: webhook_retry_settings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.webhook_retry_settings (id, tenant_id, max_attempts, base_delay_minutes, backoff_factor, enabled, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 6715 (class 0 OID 19003)
-- Dependencies: 309
-- Data for Name: workspace_template_library; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.workspace_template_library (id, slug, definition, status, version, based_on, published_at, created_by, created_at, updated_at) FROM stdin;
\.


--
-- TOC entry 6871 (class 0 OID 0)
-- Dependencies: 245
-- Name: audit_logs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.audit_logs_id_seq', 24, true);


--
-- TOC entry 6872 (class 0 OID 0)
-- Dependencies: 241
-- Name: automation_logs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.automation_logs_id_seq', 1, true);


--
-- TOC entry 6873 (class 0 OID 0)
-- Dependencies: 243
-- Name: automation_rule_settings_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.automation_rule_settings_id_seq', 10, true);


--
-- TOC entry 6874 (class 0 OID 0)
-- Dependencies: 239
-- Name: automation_rules_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.automation_rules_id_seq', 1, false);


--
-- TOC entry 6875 (class 0 OID 0)
-- Dependencies: 287
-- Name: bank_accounts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.bank_accounts_id_seq', 1, false);


--
-- TOC entry 6876 (class 0 OID 0)
-- Dependencies: 316
-- Name: brand_accounts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.brand_accounts_id_seq', 1, true);


--
-- TOC entry 6877 (class 0 OID 0)
-- Dependencies: 320
-- Name: brand_campaigns_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.brand_campaigns_id_seq', 1, false);


--
-- TOC entry 6878 (class 0 OID 0)
-- Dependencies: 324
-- Name: brand_deals_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.brand_deals_id_seq', 1, false);


--
-- TOC entry 6879 (class 0 OID 0)
-- Dependencies: 261
-- Name: calendar_events_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.calendar_events_id_seq', 1, false);


--
-- TOC entry 6880 (class 0 OID 0)
-- Dependencies: 322
-- Name: campaign_applications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.campaign_applications_id_seq', 1, false);


--
-- TOC entry 6881 (class 0 OID 0)
-- Dependencies: 285
-- Name: cashflow_entries_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.cashflow_entries_id_seq', 1, false);


--
-- TOC entry 6882 (class 0 OID 0)
-- Dependencies: 372
-- Name: client_portal_access_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.client_portal_access_id_seq', 1, false);


--
-- TOC entry 6883 (class 0 OID 0)
-- Dependencies: 249
-- Name: companies_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.companies_id_seq', 3, true);


--
-- TOC entry 6884 (class 0 OID 0)
-- Dependencies: 251
-- Name: contacts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.contacts_id_seq', 4, true);


--
-- TOC entry 6885 (class 0 OID 0)
-- Dependencies: 330
-- Name: creator_briefs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.creator_briefs_id_seq', 1, false);


--
-- TOC entry 6886 (class 0 OID 0)
-- Dependencies: 318
-- Name: creator_profiles_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.creator_profiles_id_seq', 1, false);


--
-- TOC entry 6887 (class 0 OID 0)
-- Dependencies: 314
-- Name: creators_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.creators_id_seq', 1, false);


--
-- TOC entry 6888 (class 0 OID 0)
-- Dependencies: 332
-- Name: deal_comments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.deal_comments_id_seq', 1, false);


--
-- TOC entry 6889 (class 0 OID 0)
-- Dependencies: 326
-- Name: deal_deliverables_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.deal_deliverables_id_seq', 1, false);


--
-- TOC entry 6890 (class 0 OID 0)
-- Dependencies: 328
-- Name: deal_invoices_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.deal_invoices_id_seq', 1, false);


--
-- TOC entry 6891 (class 0 OID 0)
-- Dependencies: 368
-- Name: deal_stage_history_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.deal_stage_history_id_seq', 1, false);


--
-- TOC entry 6892 (class 0 OID 0)
-- Dependencies: 340
-- Name: edu_batches_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.edu_batches_id_seq', 1, false);


--
-- TOC entry 6893 (class 0 OID 0)
-- Dependencies: 336
-- Name: edu_branches_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.edu_branches_id_seq', 1, false);


--
-- TOC entry 6894 (class 0 OID 0)
-- Dependencies: 338
-- Name: edu_courses_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.edu_courses_id_seq', 1, false);


--
-- TOC entry 6895 (class 0 OID 0)
-- Dependencies: 334
-- Name: education_setups_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.education_setups_id_seq', 1, false);


--
-- TOC entry 6896 (class 0 OID 0)
-- Dependencies: 233
-- Name: followup_sequence_steps_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.followup_sequence_steps_id_seq', 3, true);


--
-- TOC entry 6897 (class 0 OID 0)
-- Dependencies: 231
-- Name: followup_sequences_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.followup_sequences_id_seq', 1, true);


--
-- TOC entry 6898 (class 0 OID 0)
-- Dependencies: 235
-- Name: followup_tasks_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.followup_tasks_id_seq', 3, true);


--
-- TOC entry 6899 (class 0 OID 0)
-- Dependencies: 275
-- Name: industries_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.industries_id_seq', 40, true);


--
-- TOC entry 6900 (class 0 OID 0)
-- Dependencies: 374
-- Name: industry_workspaces_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.industry_workspaces_id_seq', 1, false);


--
-- TOC entry 6901 (class 0 OID 0)
-- Dependencies: 370
-- Name: invoices_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.invoices_id_seq', 1, false);


--
-- TOC entry 6902 (class 0 OID 0)
-- Dependencies: 279
-- Name: it_projects_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.it_projects_id_seq', 1, false);


--
-- TOC entry 6903 (class 0 OID 0)
-- Dependencies: 376
-- Name: it_proposals_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.it_proposals_id_seq', 1, false);


--
-- TOC entry 6904 (class 0 OID 0)
-- Dependencies: 281
-- Name: it_tickets_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.it_tickets_id_seq', 1, false);


--
-- TOC entry 6905 (class 0 OID 0)
-- Dependencies: 273
-- Name: landing_events_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.landing_events_id_seq', 1, false);


--
-- TOC entry 6906 (class 0 OID 0)
-- Dependencies: 237
-- Name: lead_responses_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.lead_responses_id_seq', 1, false);


--
-- TOC entry 6907 (class 0 OID 0)
-- Dependencies: 253
-- Name: leads_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.leads_id_seq', 16, true);


--
-- TOC entry 6908 (class 0 OID 0)
-- Dependencies: 263
-- Name: meetings_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.meetings_id_seq', 1, false);


--
-- TOC entry 6909 (class 0 OID 0)
-- Dependencies: 271
-- Name: notifications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.notifications_id_seq', 1, false);


--
-- TOC entry 6910 (class 0 OID 0)
-- Dependencies: 289
-- Name: payment_entries_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.payment_entries_id_seq', 1, false);


--
-- TOC entry 6911 (class 0 OID 0)
-- Dependencies: 310
-- Name: payout_accounts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.payout_accounts_id_seq', 1, false);


--
-- TOC entry 6912 (class 0 OID 0)
-- Dependencies: 312
-- Name: payout_transfers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.payout_transfers_id_seq', 1, false);


--
-- TOC entry 6913 (class 0 OID 0)
-- Dependencies: 247
-- Name: proposal_templates_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.proposal_templates_id_seq', 6, true);


--
-- TOC entry 6914 (class 0 OID 0)
-- Dependencies: 257
-- Name: proposals_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.proposals_id_seq', 3, true);


--
-- TOC entry 6915 (class 0 OID 0)
-- Dependencies: 350
-- Name: re_assignment_rules_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.re_assignment_rules_id_seq', 1, false);


--
-- TOC entry 6916 (class 0 OID 0)
-- Dependencies: 348
-- Name: re_channel_partners_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.re_channel_partners_id_seq', 1, false);


--
-- TOC entry 6917 (class 0 OID 0)
-- Dependencies: 344
-- Name: re_clients_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.re_clients_id_seq', 1, false);


--
-- TOC entry 6918 (class 0 OID 0)
-- Dependencies: 364
-- Name: re_commissions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.re_commissions_id_seq', 1, false);


--
-- TOC entry 6919 (class 0 OID 0)
-- Dependencies: 346
-- Name: re_deals_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.re_deals_id_seq', 1, false);


--
-- TOC entry 6920 (class 0 OID 0)
-- Dependencies: 358
-- Name: re_documents_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.re_documents_id_seq', 1, false);


--
-- TOC entry 6921 (class 0 OID 0)
-- Dependencies: 354
-- Name: re_followups_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.re_followups_id_seq', 1, false);


--
-- TOC entry 6922 (class 0 OID 0)
-- Dependencies: 362
-- Name: re_loans_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.re_loans_id_seq', 1, false);


--
-- TOC entry 6923 (class 0 OID 0)
-- Dependencies: 360
-- Name: re_negotiations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.re_negotiations_id_seq', 1, false);


--
-- TOC entry 6924 (class 0 OID 0)
-- Dependencies: 356
-- Name: re_payment_schedule_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.re_payment_schedule_id_seq', 1, false);


--
-- TOC entry 6925 (class 0 OID 0)
-- Dependencies: 342
-- Name: re_projects_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.re_projects_id_seq', 1, false);


--
-- TOC entry 6926 (class 0 OID 0)
-- Dependencies: 352
-- Name: re_properties_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.re_properties_id_seq', 1, false);


--
-- TOC entry 6927 (class 0 OID 0)
-- Dependencies: 366
-- Name: re_site_visits_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.re_site_visits_id_seq', 1, false);


--
-- TOC entry 6928 (class 0 OID 0)
-- Dependencies: 283
-- Name: role_change_history_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.role_change_history_id_seq', 1, true);


--
-- TOC entry 6929 (class 0 OID 0)
-- Dependencies: 223
-- Name: roles_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.roles_id_seq', 30, true);


--
-- TOC entry 6930 (class 0 OID 0)
-- Dependencies: 382
-- Name: system_settings_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.system_settings_id_seq', 1, false);


--
-- TOC entry 6931 (class 0 OID 0)
-- Dependencies: 267
-- Name: task_attachments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.task_attachments_id_seq', 1, false);


--
-- TOC entry 6932 (class 0 OID 0)
-- Dependencies: 259
-- Name: tasks_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.tasks_id_seq', 1, true);


--
-- TOC entry 6933 (class 0 OID 0)
-- Dependencies: 277
-- Name: tenant_industries_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.tenant_industries_id_seq', 2, true);


--
-- TOC entry 6934 (class 0 OID 0)
-- Dependencies: 229
-- Name: tenant_stages_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.tenant_stages_id_seq', 1, false);


--
-- TOC entry 6935 (class 0 OID 0)
-- Dependencies: 221
-- Name: tenants_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.tenants_id_seq', 2, true);


--
-- TOC entry 6936 (class 0 OID 0)
-- Dependencies: 269
-- Name: ticket_attachments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.ticket_attachments_id_seq', 1, false);


--
-- TOC entry 6937 (class 0 OID 0)
-- Dependencies: 265
-- Name: ticket_messages_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.ticket_messages_id_seq', 1, false);


--
-- TOC entry 6938 (class 0 OID 0)
-- Dependencies: 255
-- Name: tickets_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.tickets_id_seq', 1, false);


--
-- TOC entry 6939 (class 0 OID 0)
-- Dependencies: 219
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 5, true);


--
-- TOC entry 6940 (class 0 OID 0)
-- Dependencies: 384
-- Name: verification_checks_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.verification_checks_id_seq', 42, true);


--
-- TOC entry 6941 (class 0 OID 0)
-- Dependencies: 380
-- Name: wallet_transactions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.wallet_transactions_id_seq', 107, true);


--
-- TOC entry 6942 (class 0 OID 0)
-- Dependencies: 378
-- Name: wallets_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.wallets_id_seq', 30, true);


--
-- TOC entry 6943 (class 0 OID 0)
-- Dependencies: 227
-- Name: webhook_events_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.webhook_events_id_seq', 1, true);


--
-- TOC entry 6944 (class 0 OID 0)
-- Dependencies: 225
-- Name: webhook_retry_settings_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.webhook_retry_settings_id_seq', 1, false);


--
-- TOC entry 5873 (class 2606 OID 18750)
-- Name: affiliate_payout_requests affiliate_payout_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.affiliate_payout_requests
    ADD CONSTRAINT affiliate_payout_requests_pkey PRIMARY KEY (id);


--
-- TOC entry 5889 (class 2606 OID 18832)
-- Name: affiliate_settings affiliate_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.affiliate_settings
    ADD CONSTRAINT affiliate_settings_pkey PRIMARY KEY (id);


--
-- TOC entry 5862 (class 2606 OID 18706)
-- Name: affiliates affiliates_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.affiliates
    ADD CONSTRAINT affiliates_pkey PRIMARY KEY (id);


--
-- TOC entry 5634 (class 2606 OID 17338)
-- Name: audit_logs audit_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_pkey PRIMARY KEY (id);


--
-- TOC entry 5625 (class 2606 OID 17257)
-- Name: automation_logs automation_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.automation_logs
    ADD CONSTRAINT automation_logs_pkey PRIMARY KEY (id);


--
-- TOC entry 5629 (class 2606 OID 17288)
-- Name: automation_rule_settings automation_rule_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.automation_rule_settings
    ADD CONSTRAINT automation_rule_settings_pkey PRIMARY KEY (id);


--
-- TOC entry 5631 (class 2606 OID 17290)
-- Name: automation_rule_settings automation_rule_settings_tenant_id_rule_key_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.automation_rule_settings
    ADD CONSTRAINT automation_rule_settings_tenant_id_rule_key_key UNIQUE (tenant_id, rule_key);


--
-- TOC entry 5620 (class 2606 OID 17233)
-- Name: automation_rules automation_rules_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.automation_rules
    ADD CONSTRAINT automation_rules_pkey PRIMARY KEY (id);


--
-- TOC entry 5825 (class 2606 OID 18540)
-- Name: bank_accounts bank_accounts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bank_accounts
    ADD CONSTRAINT bank_accounts_pkey PRIMARY KEY (id);


--
-- TOC entry 5961 (class 2606 OID 19439)
-- Name: brand_accounts brand_accounts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.brand_accounts
    ADD CONSTRAINT brand_accounts_pkey PRIMARY KEY (id);


--
-- TOC entry 5981 (class 2606 OID 19506)
-- Name: brand_campaigns brand_campaigns_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.brand_campaigns
    ADD CONSTRAINT brand_campaigns_pkey PRIMARY KEY (id);


--
-- TOC entry 5999 (class 2606 OID 19569)
-- Name: brand_deals brand_deals_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.brand_deals
    ADD CONSTRAINT brand_deals_pkey PRIMARY KEY (id);


--
-- TOC entry 5711 (class 2606 OID 17647)
-- Name: calendar_events calendar_events_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.calendar_events
    ADD CONSTRAINT calendar_events_pkey PRIMARY KEY (id);


--
-- TOC entry 5989 (class 2606 OID 19537)
-- Name: campaign_applications campaign_applications_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.campaign_applications
    ADD CONSTRAINT campaign_applications_pkey PRIMARY KEY (id);


--
-- TOC entry 5814 (class 2606 OID 18505)
-- Name: cashflow_entries cashflow_entries_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cashflow_entries
    ADD CONSTRAINT cashflow_entries_pkey PRIMARY KEY (id);


--
-- TOC entry 6211 (class 2606 OID 20456)
-- Name: client_portal_access client_portal_access_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.client_portal_access
    ADD CONSTRAINT client_portal_access_pkey PRIMARY KEY (id);


--
-- TOC entry 5918 (class 2606 OID 18989)
-- Name: cms_campaigns cms_campaigns_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cms_campaigns
    ADD CONSTRAINT cms_campaigns_pkey PRIMARY KEY (id);


--
-- TOC entry 5920 (class 2606 OID 18991)
-- Name: cms_campaigns cms_campaigns_slug_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cms_campaigns
    ADD CONSTRAINT cms_campaigns_slug_key UNIQUE (slug);


--
-- TOC entry 5914 (class 2606 OID 18964)
-- Name: cms_home_slides cms_home_slides_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cms_home_slides
    ADD CONSTRAINT cms_home_slides_pkey PRIMARY KEY (id);


--
-- TOC entry 5916 (class 2606 OID 18977)
-- Name: cms_menu_items cms_menu_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cms_menu_items
    ADD CONSTRAINT cms_menu_items_pkey PRIMARY KEY (id);


--
-- TOC entry 5907 (class 2606 OID 18928)
-- Name: cms_pages cms_pages_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cms_pages
    ADD CONSTRAINT cms_pages_pkey PRIMARY KEY (id);


--
-- TOC entry 5910 (class 2606 OID 18946)
-- Name: cms_posts cms_posts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cms_posts
    ADD CONSTRAINT cms_posts_pkey PRIMARY KEY (id);


--
-- TOC entry 5922 (class 2606 OID 19001)
-- Name: cms_seo_settings cms_seo_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cms_seo_settings
    ADD CONSTRAINT cms_seo_settings_pkey PRIMARY KEY (id);


--
-- TOC entry 5652 (class 2606 OID 17399)
-- Name: companies companies_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.companies
    ADD CONSTRAINT companies_pkey PRIMARY KEY (id);


--
-- TOC entry 5659 (class 2606 OID 17428)
-- Name: contacts contacts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.contacts
    ADD CONSTRAINT contacts_pkey PRIMARY KEY (id);


--
-- TOC entry 6023 (class 2606 OID 19652)
-- Name: creator_briefs creator_briefs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.creator_briefs
    ADD CONSTRAINT creator_briefs_pkey PRIMARY KEY (id);


--
-- TOC entry 6025 (class 2606 OID 19654)
-- Name: creator_briefs creator_briefs_uuid_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.creator_briefs
    ADD CONSTRAINT creator_briefs_uuid_key UNIQUE (uuid);


--
-- TOC entry 5968 (class 2606 OID 19469)
-- Name: creator_profiles creator_profiles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.creator_profiles
    ADD CONSTRAINT creator_profiles_pkey PRIMARY KEY (id);


--
-- TOC entry 5947 (class 2606 OID 19117)
-- Name: creators creators_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.creators
    ADD CONSTRAINT creators_pkey PRIMARY KEY (id);


--
-- TOC entry 6033 (class 2606 OID 19700)
-- Name: deal_comments deal_comments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.deal_comments
    ADD CONSTRAINT deal_comments_pkey PRIMARY KEY (id);


--
-- TOC entry 6035 (class 2606 OID 19702)
-- Name: deal_comments deal_comments_uuid_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.deal_comments
    ADD CONSTRAINT deal_comments_uuid_key UNIQUE (uuid);


--
-- TOC entry 6008 (class 2606 OID 19605)
-- Name: deal_deliverables deal_deliverables_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.deal_deliverables
    ADD CONSTRAINT deal_deliverables_pkey PRIMARY KEY (id);


--
-- TOC entry 6014 (class 2606 OID 19631)
-- Name: deal_invoices deal_invoices_number_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.deal_invoices
    ADD CONSTRAINT deal_invoices_number_key UNIQUE (number);


--
-- TOC entry 6016 (class 2606 OID 19627)
-- Name: deal_invoices deal_invoices_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.deal_invoices
    ADD CONSTRAINT deal_invoices_pkey PRIMARY KEY (id);


--
-- TOC entry 6018 (class 2606 OID 19629)
-- Name: deal_invoices deal_invoices_uuid_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.deal_invoices
    ADD CONSTRAINT deal_invoices_uuid_key UNIQUE (uuid);


--
-- TOC entry 6201 (class 2606 OID 20417)
-- Name: deal_stage_history deal_stage_history_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.deal_stage_history
    ADD CONSTRAINT deal_stage_history_pkey PRIMARY KEY (id);


--
-- TOC entry 6061 (class 2606 OID 19820)
-- Name: edu_batches edu_batches_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.edu_batches
    ADD CONSTRAINT edu_batches_pkey PRIMARY KEY (id);


--
-- TOC entry 6049 (class 2606 OID 19764)
-- Name: edu_branches edu_branches_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.edu_branches
    ADD CONSTRAINT edu_branches_pkey PRIMARY KEY (id);


--
-- TOC entry 6055 (class 2606 OID 19793)
-- Name: edu_courses edu_courses_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.edu_courses
    ADD CONSTRAINT edu_courses_pkey PRIMARY KEY (id);


--
-- TOC entry 6041 (class 2606 OID 19733)
-- Name: education_setups education_setups_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.education_setups
    ADD CONSTRAINT education_setups_pkey PRIMARY KEY (id);


--
-- TOC entry 5608 (class 2606 OID 16855)
-- Name: followup_sequence_steps followup_sequence_steps_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.followup_sequence_steps
    ADD CONSTRAINT followup_sequence_steps_pkey PRIMARY KEY (id);


--
-- TOC entry 5605 (class 2606 OID 16829)
-- Name: followup_sequences followup_sequences_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.followup_sequences
    ADD CONSTRAINT followup_sequences_pkey PRIMARY KEY (id);


--
-- TOC entry 5611 (class 2606 OID 16876)
-- Name: followup_tasks followup_tasks_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.followup_tasks
    ADD CONSTRAINT followup_tasks_pkey PRIMARY KEY (id);


--
-- TOC entry 5760 (class 2606 OID 17879)
-- Name: industries industries_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.industries
    ADD CONSTRAINT industries_pkey PRIMARY KEY (id);


--
-- TOC entry 6217 (class 2606 OID 20485)
-- Name: industry_workspaces industry_workspaces_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.industry_workspaces
    ADD CONSTRAINT industry_workspaces_pkey PRIMARY KEY (id);


--
-- TOC entry 6206 (class 2606 OID 20436)
-- Name: invoices invoices_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.invoices
    ADD CONSTRAINT invoices_pkey PRIMARY KEY (id);


--
-- TOC entry 5775 (class 2606 OID 17947)
-- Name: it_projects it_projects_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.it_projects
    ADD CONSTRAINT it_projects_pkey PRIMARY KEY (id);


--
-- TOC entry 6222 (class 2606 OID 20514)
-- Name: it_proposals it_proposals_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.it_proposals
    ADD CONSTRAINT it_proposals_pkey PRIMARY KEY (id);


--
-- TOC entry 5788 (class 2606 OID 17997)
-- Name: it_tickets it_tickets_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.it_tickets
    ADD CONSTRAINT it_tickets_pkey PRIMARY KEY (id);


--
-- TOC entry 5758 (class 2606 OID 17849)
-- Name: landing_events landing_events_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.landing_events
    ADD CONSTRAINT landing_events_pkey PRIMARY KEY (id);


--
-- TOC entry 5871 (class 2606 OID 18728)
-- Name: lead_campaigns lead_campaigns_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lead_campaigns
    ADD CONSTRAINT lead_campaigns_pkey PRIMARY KEY (id);


--
-- TOC entry 5860 (class 2606 OID 18687)
-- Name: lead_channels lead_channels_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lead_channels
    ADD CONSTRAINT lead_channels_pkey PRIMARY KEY (id);


--
-- TOC entry 5887 (class 2606 OID 18773)
-- Name: lead_conversions lead_conversions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lead_conversions
    ADD CONSTRAINT lead_conversions_pkey PRIMARY KEY (id);


--
-- TOC entry 5618 (class 2606 OID 16921)
-- Name: lead_responses lead_responses_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lead_responses
    ADD CONSTRAINT lead_responses_pkey PRIMARY KEY (id);


--
-- TOC entry 5676 (class 2606 OID 17464)
-- Name: leads leads_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leads
    ADD CONSTRAINT leads_email_key UNIQUE (email);


--
-- TOC entry 5678 (class 2606 OID 17462)
-- Name: leads leads_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leads
    ADD CONSTRAINT leads_pkey PRIMARY KEY (id);


--
-- TOC entry 5722 (class 2606 OID 17686)
-- Name: meetings meetings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.meetings
    ADD CONSTRAINT meetings_pkey PRIMARY KEY (id);


--
-- TOC entry 5745 (class 2606 OID 17813)
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- TOC entry 5898 (class 2606 OID 18857)
-- Name: pack_configs pack_configs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pack_configs
    ADD CONSTRAINT pack_configs_pkey PRIMARY KEY (id);


--
-- TOC entry 5847 (class 2606 OID 18627)
-- Name: pack_documents pack_documents_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pack_documents
    ADD CONSTRAINT pack_documents_pkey PRIMARY KEY (id);


--
-- TOC entry 5851 (class 2606 OID 18650)
-- Name: pack_payments pack_payments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pack_payments
    ADD CONSTRAINT pack_payments_pkey PRIMARY KEY (id);


--
-- TOC entry 5843 (class 2606 OID 18598)
-- Name: pack_records pack_records_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pack_records
    ADD CONSTRAINT pack_records_pkey PRIMARY KEY (id);


--
-- TOC entry 5832 (class 2606 OID 18566)
-- Name: payment_entries payment_entries_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payment_entries
    ADD CONSTRAINT payment_entries_pkey PRIMARY KEY (id);


--
-- TOC entry 5936 (class 2606 OID 19043)
-- Name: payout_accounts payout_accounts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payout_accounts
    ADD CONSTRAINT payout_accounts_pkey PRIMARY KEY (id);


--
-- TOC entry 5945 (class 2606 OID 19080)
-- Name: payout_transfers payout_transfers_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payout_transfers
    ADD CONSTRAINT payout_transfers_pkey PRIMARY KEY (id);


--
-- TOC entry 5905 (class 2606 OID 18896)
-- Name: proposal_events proposal_events_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.proposal_events
    ADD CONSTRAINT proposal_events_pkey PRIMARY KEY (id);


--
-- TOC entry 5650 (class 2606 OID 17372)
-- Name: proposal_templates proposal_templates_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.proposal_templates
    ADD CONSTRAINT proposal_templates_pkey PRIMARY KEY (id);


--
-- TOC entry 5701 (class 2606 OID 17553)
-- Name: proposals proposals_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.proposals
    ADD CONSTRAINT proposals_pkey PRIMARY KEY (id);


--
-- TOC entry 6123 (class 2606 OID 19981)
-- Name: re_assignment_rules re_assignment_rules_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_assignment_rules
    ADD CONSTRAINT re_assignment_rules_pkey PRIMARY KEY (id);


--
-- TOC entry 6117 (class 2606 OID 19953)
-- Name: re_channel_partners re_channel_partners_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_channel_partners
    ADD CONSTRAINT re_channel_partners_pkey PRIMARY KEY (id);


--
-- TOC entry 6095 (class 2606 OID 19893)
-- Name: re_clients re_clients_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_clients
    ADD CONSTRAINT re_clients_pkey PRIMARY KEY (id);


--
-- TOC entry 6187 (class 2606 OID 20259)
-- Name: re_commissions re_commissions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_commissions
    ADD CONSTRAINT re_commissions_pkey PRIMARY KEY (id);


--
-- TOC entry 6111 (class 2606 OID 19924)
-- Name: re_deals re_deals_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_deals
    ADD CONSTRAINT re_deals_pkey PRIMARY KEY (id);


--
-- TOC entry 6164 (class 2606 OID 20139)
-- Name: re_documents re_documents_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_documents
    ADD CONSTRAINT re_documents_pkey PRIMARY KEY (id);


--
-- TOC entry 6166 (class 2606 OID 20141)
-- Name: re_documents re_documents_uuid_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_documents
    ADD CONSTRAINT re_documents_uuid_key UNIQUE (uuid);


--
-- TOC entry 6147 (class 2606 OID 20057)
-- Name: re_followups re_followups_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_followups
    ADD CONSTRAINT re_followups_pkey PRIMARY KEY (id);


--
-- TOC entry 6179 (class 2606 OID 20220)
-- Name: re_loans re_loans_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_loans
    ADD CONSTRAINT re_loans_pkey PRIMARY KEY (id);


--
-- TOC entry 6173 (class 2606 OID 20180)
-- Name: re_negotiations re_negotiations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_negotiations
    ADD CONSTRAINT re_negotiations_pkey PRIMARY KEY (id);


--
-- TOC entry 6155 (class 2606 OID 20096)
-- Name: re_payment_schedule re_payment_schedule_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_payment_schedule
    ADD CONSTRAINT re_payment_schedule_pkey PRIMARY KEY (id);


--
-- TOC entry 6157 (class 2606 OID 20098)
-- Name: re_payment_schedule re_payment_schedule_uuid_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_payment_schedule
    ADD CONSTRAINT re_payment_schedule_uuid_key UNIQUE (uuid);


--
-- TOC entry 6076 (class 2606 OID 19861)
-- Name: re_projects re_projects_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_projects
    ADD CONSTRAINT re_projects_pkey PRIMARY KEY (id);


--
-- TOC entry 6138 (class 2606 OID 20015)
-- Name: re_properties re_properties_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_properties
    ADD CONSTRAINT re_properties_pkey PRIMARY KEY (id);


--
-- TOC entry 6199 (class 2606 OID 20299)
-- Name: re_site_visits re_site_visits_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_site_visits
    ADD CONSTRAINT re_site_visits_pkey PRIMARY KEY (id);


--
-- TOC entry 5812 (class 2606 OID 18048)
-- Name: role_change_history role_change_history_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.role_change_history
    ADD CONSTRAINT role_change_history_pkey PRIMARY KEY (id);


--
-- TOC entry 5586 (class 2606 OID 16538)
-- Name: roles roles_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_name_key UNIQUE (name);


--
-- TOC entry 5588 (class 2606 OID 16536)
-- Name: roles roles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_pkey PRIMARY KEY (id);


--
-- TOC entry 6246 (class 2606 OID 20620)
-- Name: system_settings system_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.system_settings
    ADD CONSTRAINT system_settings_pkey PRIMARY KEY (id);


--
-- TOC entry 5730 (class 2606 OID 17753)
-- Name: task_attachments task_attachments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.task_attachments
    ADD CONSTRAINT task_attachments_pkey PRIMARY KEY (id);


--
-- TOC entry 5709 (class 2606 OID 17596)
-- Name: tasks tasks_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tasks
    ADD CONSTRAINT tasks_pkey PRIMARY KEY (id);


--
-- TOC entry 5773 (class 2606 OID 17898)
-- Name: tenant_industries tenant_industries_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenant_industries
    ADD CONSTRAINT tenant_industries_pkey PRIMARY KEY (id);


--
-- TOC entry 5603 (class 2606 OID 16807)
-- Name: tenant_stages tenant_stages_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenant_stages
    ADD CONSTRAINT tenant_stages_pkey PRIMARY KEY (id);


--
-- TOC entry 5580 (class 2606 OID 16520)
-- Name: tenants tenants_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenants
    ADD CONSTRAINT tenants_pkey PRIMARY KEY (id);


--
-- TOC entry 5582 (class 2606 OID 16522)
-- Name: tenants tenants_subdomain_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenants
    ADD CONSTRAINT tenants_subdomain_key UNIQUE (subdomain);


--
-- TOC entry 5584 (class 2606 OID 16547)
-- Name: tenants tenants_webhook_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenants
    ADD CONSTRAINT tenants_webhook_id_key UNIQUE (webhook_id);


--
-- TOC entry 5734 (class 2606 OID 17778)
-- Name: ticket_attachments ticket_attachments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ticket_attachments
    ADD CONSTRAINT ticket_attachments_pkey PRIMARY KEY (id);


--
-- TOC entry 5726 (class 2606 OID 17728)
-- Name: ticket_messages ticket_messages_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ticket_messages
    ADD CONSTRAINT ticket_messages_pkey PRIMARY KEY (id);


--
-- TOC entry 5687 (class 2606 OID 17512)
-- Name: tickets tickets_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tickets
    ADD CONSTRAINT tickets_pkey PRIMARY KEY (id);


--
-- TOC entry 5997 (class 2606 OID 19539)
-- Name: campaign_applications uq_campaign_creator; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.campaign_applications
    ADD CONSTRAINT uq_campaign_creator UNIQUE (campaign_id, creator_id);


--
-- TOC entry 5575 (class 2606 OID 16423)
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- TOC entry 6254 (class 2606 OID 20635)
-- Name: verification_checks verification_checks_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.verification_checks
    ADD CONSTRAINT verification_checks_pkey PRIMARY KEY (id);


--
-- TOC entry 5855 (class 2606 OID 18667)
-- Name: verifications verifications_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.verifications
    ADD CONSTRAINT verifications_pkey PRIMARY KEY (id);


--
-- TOC entry 6244 (class 2606 OID 20591)
-- Name: wallet_transactions wallet_transactions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wallet_transactions
    ADD CONSTRAINT wallet_transactions_pkey PRIMARY KEY (id);


--
-- TOC entry 6237 (class 2606 OID 20562)
-- Name: wallets wallets_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wallets
    ADD CONSTRAINT wallets_pkey PRIMARY KEY (id);


--
-- TOC entry 5599 (class 2606 OID 16692)
-- Name: webhook_events webhook_events_event_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.webhook_events
    ADD CONSTRAINT webhook_events_event_id_key UNIQUE (event_id);


--
-- TOC entry 5601 (class 2606 OID 16690)
-- Name: webhook_events webhook_events_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.webhook_events
    ADD CONSTRAINT webhook_events_pkey PRIMARY KEY (id);


--
-- TOC entry 5591 (class 2606 OID 16668)
-- Name: webhook_retry_settings webhook_retry_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.webhook_retry_settings
    ADD CONSTRAINT webhook_retry_settings_pkey PRIMARY KEY (id);


--
-- TOC entry 5593 (class 2606 OID 16670)
-- Name: webhook_retry_settings webhook_retry_settings_tenant_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.webhook_retry_settings
    ADD CONSTRAINT webhook_retry_settings_tenant_id_key UNIQUE (tenant_id);


--
-- TOC entry 5927 (class 2606 OID 19016)
-- Name: workspace_template_library workspace_template_library_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.workspace_template_library
    ADD CONSTRAINT workspace_template_library_pkey PRIMARY KEY (id);


--
-- TOC entry 5626 (class 1259 OID 17268)
-- Name: idx_logs_rule; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_logs_rule ON public.automation_logs USING btree (rule_id);


--
-- TOC entry 5627 (class 1259 OID 17269)
-- Name: idx_logs_tenant; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_logs_tenant ON public.automation_logs USING btree (tenant_id);


--
-- TOC entry 5688 (class 1259 OID 20545)
-- Name: idx_proposals_industry; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_proposals_industry ON public.proposals USING btree (industry);


--
-- TOC entry 5616 (class 1259 OID 16937)
-- Name: idx_responses_lead; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_responses_lead ON public.lead_responses USING btree (lead_id);


--
-- TOC entry 5589 (class 1259 OID 16698)
-- Name: idx_retry_settings_tenant; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_retry_settings_tenant ON public.webhook_retry_settings USING btree (tenant_id);


--
-- TOC entry 5632 (class 1259 OID 17296)
-- Name: idx_rule_settings_tenant; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_rule_settings_tenant ON public.automation_rule_settings USING btree (tenant_id);


--
-- TOC entry 5621 (class 1259 OID 17246)
-- Name: idx_rules_active; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_rules_active ON public.automation_rules USING btree (is_active);


--
-- TOC entry 5622 (class 1259 OID 17244)
-- Name: idx_rules_tenant; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_rules_tenant ON public.automation_rules USING btree (tenant_id);


--
-- TOC entry 5623 (class 1259 OID 17245)
-- Name: idx_rules_type; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_rules_type ON public.automation_rules USING btree (rule_type);


--
-- TOC entry 5606 (class 1259 OID 16840)
-- Name: idx_sequences_tenant; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_sequences_tenant ON public.followup_sequences USING btree (tenant_id);


--
-- TOC entry 5609 (class 1259 OID 16861)
-- Name: idx_steps_sequence; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_steps_sequence ON public.followup_sequence_steps USING btree (sequence_id);


--
-- TOC entry 5612 (class 1259 OID 16910)
-- Name: idx_tasks_due; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_tasks_due ON public.followup_tasks USING btree (due_date);


--
-- TOC entry 5613 (class 1259 OID 16908)
-- Name: idx_tasks_lead; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_tasks_lead ON public.followup_tasks USING btree (lead_id);


--
-- TOC entry 5614 (class 1259 OID 16909)
-- Name: idx_tasks_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_tasks_status ON public.followup_tasks USING btree (status);


--
-- TOC entry 5615 (class 1259 OID 16907)
-- Name: idx_tasks_tenant; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_tasks_tenant ON public.followup_tasks USING btree (tenant_id);


--
-- TOC entry 5576 (class 1259 OID 16954)
-- Name: idx_tenants_auto_followup; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_tenants_auto_followup ON public.tenants USING btree (auto_followup_enabled);


--
-- TOC entry 5577 (class 1259 OID 16543)
-- Name: idx_tenants_subdomain; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_tenants_subdomain ON public.tenants USING btree (subdomain);


--
-- TOC entry 5566 (class 1259 OID 16539)
-- Name: idx_users_email; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_users_email ON public.users USING btree (email);


--
-- TOC entry 5567 (class 1259 OID 16540)
-- Name: idx_users_role; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_users_role ON public.users USING btree (role);


--
-- TOC entry 5568 (class 1259 OID 16541)
-- Name: idx_users_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_users_status ON public.users USING btree (status);


--
-- TOC entry 5569 (class 1259 OID 16542)
-- Name: idx_users_tenant; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_users_tenant ON public.users USING btree (tenant_id);


--
-- TOC entry 5594 (class 1259 OID 16702)
-- Name: idx_webhook_events_event_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_webhook_events_event_id ON public.webhook_events USING btree (event_id);


--
-- TOC entry 5595 (class 1259 OID 16701)
-- Name: idx_webhook_events_next_retry; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_webhook_events_next_retry ON public.webhook_events USING btree (next_retry_at);


--
-- TOC entry 5596 (class 1259 OID 16700)
-- Name: idx_webhook_events_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_webhook_events_status ON public.webhook_events USING btree (status);


--
-- TOC entry 5597 (class 1259 OID 16699)
-- Name: idx_webhook_events_tenant; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_webhook_events_tenant ON public.webhook_events USING btree (tenant_id);


--
-- TOC entry 5874 (class 1259 OID 18764)
-- Name: ix_affiliate_payout_requests_affiliate_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_affiliate_payout_requests_affiliate_id ON public.affiliate_payout_requests USING btree (affiliate_id);


--
-- TOC entry 5875 (class 1259 OID 18761)
-- Name: ix_affiliate_payout_requests_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_affiliate_payout_requests_created_at ON public.affiliate_payout_requests USING btree (created_at);


--
-- TOC entry 5876 (class 1259 OID 18765)
-- Name: ix_affiliate_payout_requests_referral_code; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_affiliate_payout_requests_referral_code ON public.affiliate_payout_requests USING btree (referral_code);


--
-- TOC entry 5877 (class 1259 OID 18763)
-- Name: ix_affiliate_payout_requests_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_affiliate_payout_requests_status ON public.affiliate_payout_requests USING btree (status);


--
-- TOC entry 5878 (class 1259 OID 18762)
-- Name: ix_affiliate_payout_requests_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_affiliate_payout_requests_tenant_id ON public.affiliate_payout_requests USING btree (tenant_id);


--
-- TOC entry 5890 (class 1259 OID 18838)
-- Name: ix_affiliate_settings_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_affiliate_settings_tenant_id ON public.affiliate_settings USING btree (tenant_id);


--
-- TOC entry 5863 (class 1259 OID 18716)
-- Name: ix_affiliates_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_affiliates_created_at ON public.affiliates USING btree (created_at);


--
-- TOC entry 5864 (class 1259 OID 18715)
-- Name: ix_affiliates_email; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_affiliates_email ON public.affiliates USING btree (email);


--
-- TOC entry 5865 (class 1259 OID 18712)
-- Name: ix_affiliates_referral_code; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_affiliates_referral_code ON public.affiliates USING btree (referral_code);


--
-- TOC entry 5866 (class 1259 OID 18714)
-- Name: ix_affiliates_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_affiliates_status ON public.affiliates USING btree (status);


--
-- TOC entry 5867 (class 1259 OID 18713)
-- Name: ix_affiliates_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_affiliates_tenant_id ON public.affiliates USING btree (tenant_id);


--
-- TOC entry 5635 (class 1259 OID 17349)
-- Name: ix_audit_logs_action; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_audit_logs_action ON public.audit_logs USING btree (action);


--
-- TOC entry 5636 (class 1259 OID 17352)
-- Name: ix_audit_logs_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_audit_logs_created_at ON public.audit_logs USING btree (created_at);


--
-- TOC entry 5637 (class 1259 OID 17354)
-- Name: ix_audit_logs_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_audit_logs_id ON public.audit_logs USING btree (id);


--
-- TOC entry 5638 (class 1259 OID 17357)
-- Name: ix_audit_logs_row_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_audit_logs_row_id ON public.audit_logs USING btree (row_id);


--
-- TOC entry 5639 (class 1259 OID 17358)
-- Name: ix_audit_logs_table_name; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_audit_logs_table_name ON public.audit_logs USING btree (table_name);


--
-- TOC entry 5640 (class 1259 OID 17353)
-- Name: ix_audit_logs_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_audit_logs_tenant_id ON public.audit_logs USING btree (tenant_id);


--
-- TOC entry 5641 (class 1259 OID 17356)
-- Name: ix_audit_logs_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_audit_logs_user_id ON public.audit_logs USING btree (user_id);


--
-- TOC entry 5642 (class 1259 OID 17359)
-- Name: ix_audit_row; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_audit_row ON public.audit_logs USING btree (table_name, row_id);


--
-- TOC entry 5643 (class 1259 OID 17351)
-- Name: ix_audit_tenant_action; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_audit_tenant_action ON public.audit_logs USING btree (tenant_id, action);


--
-- TOC entry 5644 (class 1259 OID 17350)
-- Name: ix_audit_tenant_created; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_audit_tenant_created ON public.audit_logs USING btree (tenant_id, created_at);


--
-- TOC entry 5645 (class 1259 OID 17355)
-- Name: ix_audit_tenant_table; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_audit_tenant_table ON public.audit_logs USING btree (tenant_id, table_name);


--
-- TOC entry 5826 (class 1259 OID 18547)
-- Name: ix_bank_accounts_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_bank_accounts_id ON public.bank_accounts USING btree (id);


--
-- TOC entry 5827 (class 1259 OID 18546)
-- Name: ix_bank_accounts_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_bank_accounts_tenant_id ON public.bank_accounts USING btree (tenant_id);


--
-- TOC entry 5962 (class 1259 OID 19454)
-- Name: ix_brand_accounts_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_brand_accounts_created_at ON public.brand_accounts USING btree (created_at);


--
-- TOC entry 5963 (class 1259 OID 19450)
-- Name: ix_brand_accounts_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_brand_accounts_id ON public.brand_accounts USING btree (id);


--
-- TOC entry 5964 (class 1259 OID 19453)
-- Name: ix_brand_accounts_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_brand_accounts_tenant_id ON public.brand_accounts USING btree (tenant_id);


--
-- TOC entry 5965 (class 1259 OID 19452)
-- Name: ix_brand_accounts_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_brand_accounts_user_id ON public.brand_accounts USING btree (user_id);


--
-- TOC entry 5966 (class 1259 OID 19451)
-- Name: ix_brand_accounts_uuid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_brand_accounts_uuid ON public.brand_accounts USING btree (uuid);


--
-- TOC entry 5982 (class 1259 OID 19522)
-- Name: ix_brand_campaigns_brand_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_brand_campaigns_brand_user_id ON public.brand_campaigns USING btree (brand_user_id);


--
-- TOC entry 5983 (class 1259 OID 19521)
-- Name: ix_brand_campaigns_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_brand_campaigns_created_at ON public.brand_campaigns USING btree (created_at);


--
-- TOC entry 5984 (class 1259 OID 19519)
-- Name: ix_brand_campaigns_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_brand_campaigns_id ON public.brand_campaigns USING btree (id);


--
-- TOC entry 5985 (class 1259 OID 19518)
-- Name: ix_brand_campaigns_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_brand_campaigns_status ON public.brand_campaigns USING btree (status);


--
-- TOC entry 5986 (class 1259 OID 19517)
-- Name: ix_brand_campaigns_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_brand_campaigns_tenant_id ON public.brand_campaigns USING btree (tenant_id);


--
-- TOC entry 5987 (class 1259 OID 19520)
-- Name: ix_brand_campaigns_uuid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_brand_campaigns_uuid ON public.brand_campaigns USING btree (uuid);


--
-- TOC entry 6000 (class 1259 OID 19588)
-- Name: ix_brand_deals_brand_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_brand_deals_brand_user_id ON public.brand_deals USING btree (brand_user_id);


--
-- TOC entry 6001 (class 1259 OID 19591)
-- Name: ix_brand_deals_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_brand_deals_created_at ON public.brand_deals USING btree (created_at);


--
-- TOC entry 6002 (class 1259 OID 19590)
-- Name: ix_brand_deals_creator_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_brand_deals_creator_id ON public.brand_deals USING btree (creator_id);


--
-- TOC entry 6003 (class 1259 OID 19587)
-- Name: ix_brand_deals_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_brand_deals_id ON public.brand_deals USING btree (id);


--
-- TOC entry 6004 (class 1259 OID 19586)
-- Name: ix_brand_deals_stage; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_brand_deals_stage ON public.brand_deals USING btree (stage);


--
-- TOC entry 6005 (class 1259 OID 19585)
-- Name: ix_brand_deals_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_brand_deals_tenant_id ON public.brand_deals USING btree (tenant_id);


--
-- TOC entry 6006 (class 1259 OID 19589)
-- Name: ix_brand_deals_uuid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_brand_deals_uuid ON public.brand_deals USING btree (uuid);


--
-- TOC entry 5712 (class 1259 OID 17670)
-- Name: ix_calendar_events_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_calendar_events_id ON public.calendar_events USING btree (id);


--
-- TOC entry 5713 (class 1259 OID 17669)
-- Name: ix_calendar_events_start_time; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_calendar_events_start_time ON public.calendar_events USING btree (start_time);


--
-- TOC entry 5714 (class 1259 OID 17668)
-- Name: ix_calendar_events_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_calendar_events_tenant_id ON public.calendar_events USING btree (tenant_id);


--
-- TOC entry 5715 (class 1259 OID 17671)
-- Name: ix_calendar_events_uuid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_calendar_events_uuid ON public.calendar_events USING btree (uuid);


--
-- TOC entry 5990 (class 1259 OID 19555)
-- Name: ix_campaign_applications_campaign_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_campaign_applications_campaign_id ON public.campaign_applications USING btree (campaign_id);


--
-- TOC entry 5991 (class 1259 OID 19551)
-- Name: ix_campaign_applications_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_campaign_applications_created_at ON public.campaign_applications USING btree (created_at);


--
-- TOC entry 5992 (class 1259 OID 19553)
-- Name: ix_campaign_applications_creator_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_campaign_applications_creator_id ON public.campaign_applications USING btree (creator_id);


--
-- TOC entry 5993 (class 1259 OID 19554)
-- Name: ix_campaign_applications_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_campaign_applications_id ON public.campaign_applications USING btree (id);


--
-- TOC entry 5994 (class 1259 OID 19552)
-- Name: ix_campaign_applications_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_campaign_applications_status ON public.campaign_applications USING btree (status);


--
-- TOC entry 5995 (class 1259 OID 19550)
-- Name: ix_campaign_applications_uuid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_campaign_applications_uuid ON public.campaign_applications USING btree (uuid);


--
-- TOC entry 5815 (class 1259 OID 18526)
-- Name: ix_cashflow_entries_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_cashflow_entries_created_at ON public.cashflow_entries USING btree (created_at);


--
-- TOC entry 5816 (class 1259 OID 18528)
-- Name: ix_cashflow_entries_due_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_cashflow_entries_due_date ON public.cashflow_entries USING btree (due_date);


--
-- TOC entry 5817 (class 1259 OID 18522)
-- Name: ix_cashflow_entries_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_cashflow_entries_id ON public.cashflow_entries USING btree (id);


--
-- TOC entry 5818 (class 1259 OID 18524)
-- Name: ix_cashflow_entries_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_cashflow_entries_status ON public.cashflow_entries USING btree (status);


--
-- TOC entry 5819 (class 1259 OID 18525)
-- Name: ix_cashflow_entries_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_cashflow_entries_tenant_id ON public.cashflow_entries USING btree (tenant_id);


--
-- TOC entry 5820 (class 1259 OID 18521)
-- Name: ix_cashflow_entries_type; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_cashflow_entries_type ON public.cashflow_entries USING btree (type);


--
-- TOC entry 5821 (class 1259 OID 18529)
-- Name: ix_cashflow_entries_uuid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_cashflow_entries_uuid ON public.cashflow_entries USING btree (uuid);


--
-- TOC entry 5822 (class 1259 OID 18527)
-- Name: ix_cashflow_tenant_due; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_cashflow_tenant_due ON public.cashflow_entries USING btree (tenant_id, due_date);


--
-- TOC entry 5823 (class 1259 OID 18523)
-- Name: ix_cashflow_tenant_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_cashflow_tenant_status ON public.cashflow_entries USING btree (tenant_id, status);


--
-- TOC entry 6212 (class 1259 OID 20469)
-- Name: ix_client_portal_access_client_email; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_client_portal_access_client_email ON public.client_portal_access USING btree (client_email);


--
-- TOC entry 6213 (class 1259 OID 20468)
-- Name: ix_client_portal_access_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_client_portal_access_created_at ON public.client_portal_access USING btree (created_at);


--
-- TOC entry 6214 (class 1259 OID 20470)
-- Name: ix_client_portal_access_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_client_portal_access_id ON public.client_portal_access USING btree (id);


--
-- TOC entry 6215 (class 1259 OID 20467)
-- Name: ix_client_portal_access_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_client_portal_access_tenant_id ON public.client_portal_access USING btree (tenant_id);


--
-- TOC entry 5908 (class 1259 OID 18934)
-- Name: ix_cms_pages_slug; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_cms_pages_slug ON public.cms_pages USING btree (slug);


--
-- TOC entry 5911 (class 1259 OID 18953)
-- Name: ix_cms_posts_slug; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_cms_posts_slug ON public.cms_posts USING btree (slug);


--
-- TOC entry 5912 (class 1259 OID 18952)
-- Name: ix_cms_posts_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_cms_posts_status ON public.cms_posts USING btree (status);


--
-- TOC entry 5653 (class 1259 OID 17412)
-- Name: ix_companies_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_companies_id ON public.companies USING btree (id);


--
-- TOC entry 5654 (class 1259 OID 17414)
-- Name: ix_companies_industry; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_companies_industry ON public.companies USING btree (industry);


--
-- TOC entry 5655 (class 1259 OID 17411)
-- Name: ix_companies_name; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_companies_name ON public.companies USING btree (name);


--
-- TOC entry 5656 (class 1259 OID 17410)
-- Name: ix_companies_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_companies_tenant_id ON public.companies USING btree (tenant_id);


--
-- TOC entry 5657 (class 1259 OID 17413)
-- Name: ix_companies_uuid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_companies_uuid ON public.companies USING btree (uuid);


--
-- TOC entry 5660 (class 1259 OID 17446)
-- Name: ix_contacts_company_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_contacts_company_id ON public.contacts USING btree (company_id);


--
-- TOC entry 5661 (class 1259 OID 17448)
-- Name: ix_contacts_email; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_contacts_email ON public.contacts USING btree (email);


--
-- TOC entry 5662 (class 1259 OID 17444)
-- Name: ix_contacts_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_contacts_id ON public.contacts USING btree (id);


--
-- TOC entry 5663 (class 1259 OID 17447)
-- Name: ix_contacts_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_contacts_tenant_id ON public.contacts USING btree (tenant_id);


--
-- TOC entry 5664 (class 1259 OID 17445)
-- Name: ix_contacts_uuid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_contacts_uuid ON public.contacts USING btree (uuid);


--
-- TOC entry 6026 (class 1259 OID 19682)
-- Name: ix_creator_briefs_brand_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_creator_briefs_brand_user_id ON public.creator_briefs USING btree (brand_user_id);


--
-- TOC entry 6027 (class 1259 OID 19685)
-- Name: ix_creator_briefs_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_creator_briefs_created_at ON public.creator_briefs USING btree (created_at);


--
-- TOC entry 6028 (class 1259 OID 19683)
-- Name: ix_creator_briefs_creator_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_creator_briefs_creator_id ON public.creator_briefs USING btree (creator_id);


--
-- TOC entry 6029 (class 1259 OID 19680)
-- Name: ix_creator_briefs_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_creator_briefs_id ON public.creator_briefs USING btree (id);


--
-- TOC entry 6030 (class 1259 OID 19681)
-- Name: ix_creator_briefs_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_creator_briefs_status ON public.creator_briefs USING btree (status);


--
-- TOC entry 6031 (class 1259 OID 19684)
-- Name: ix_creator_briefs_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_creator_briefs_tenant_id ON public.creator_briefs USING btree (tenant_id);


--
-- TOC entry 5969 (class 1259 OID 19482)
-- Name: ix_creator_profiles_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_creator_profiles_created_at ON public.creator_profiles USING btree (created_at);


--
-- TOC entry 5970 (class 1259 OID 19488)
-- Name: ix_creator_profiles_engagement_rate; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_creator_profiles_engagement_rate ON public.creator_profiles USING btree (engagement_rate);


--
-- TOC entry 5971 (class 1259 OID 19481)
-- Name: ix_creator_profiles_followers; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_creator_profiles_followers ON public.creator_profiles USING btree (followers);


--
-- TOC entry 5972 (class 1259 OID 19483)
-- Name: ix_creator_profiles_handle; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_creator_profiles_handle ON public.creator_profiles USING btree (handle);


--
-- TOC entry 5973 (class 1259 OID 19484)
-- Name: ix_creator_profiles_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_creator_profiles_id ON public.creator_profiles USING btree (id);


--
-- TOC entry 5974 (class 1259 OID 19486)
-- Name: ix_creator_profiles_is_active; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_creator_profiles_is_active ON public.creator_profiles USING btree (is_active);


--
-- TOC entry 5975 (class 1259 OID 19485)
-- Name: ix_creator_profiles_location; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_creator_profiles_location ON public.creator_profiles USING btree (location);


--
-- TOC entry 5976 (class 1259 OID 19490)
-- Name: ix_creator_profiles_niche; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_creator_profiles_niche ON public.creator_profiles USING btree (niche);


--
-- TOC entry 5977 (class 1259 OID 19489)
-- Name: ix_creator_profiles_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_creator_profiles_tenant_id ON public.creator_profiles USING btree (tenant_id);


--
-- TOC entry 5978 (class 1259 OID 19480)
-- Name: ix_creator_profiles_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_creator_profiles_user_id ON public.creator_profiles USING btree (user_id);


--
-- TOC entry 5979 (class 1259 OID 19487)
-- Name: ix_creator_profiles_uuid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_creator_profiles_uuid ON public.creator_profiles USING btree (uuid);


--
-- TOC entry 5948 (class 1259 OID 19129)
-- Name: ix_creators_category; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_creators_category ON public.creators USING btree (category);


--
-- TOC entry 5949 (class 1259 OID 19128)
-- Name: ix_creators_city; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_creators_city ON public.creators USING btree (city);


--
-- TOC entry 5950 (class 1259 OID 19131)
-- Name: ix_creators_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_creators_created_at ON public.creators USING btree (created_at);


--
-- TOC entry 5951 (class 1259 OID 19130)
-- Name: ix_creators_email; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_creators_email ON public.creators USING btree (email);


--
-- TOC entry 5952 (class 1259 OID 19133)
-- Name: ix_creators_engagement; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_creators_engagement ON public.creators USING btree (engagement);


--
-- TOC entry 5953 (class 1259 OID 19126)
-- Name: ix_creators_followers; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_creators_followers ON public.creators USING btree (followers);


--
-- TOC entry 5954 (class 1259 OID 19134)
-- Name: ix_creators_handle; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_creators_handle ON public.creators USING btree (handle);


--
-- TOC entry 5955 (class 1259 OID 19123)
-- Name: ix_creators_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_creators_id ON public.creators USING btree (id);


--
-- TOC entry 5956 (class 1259 OID 19127)
-- Name: ix_creators_is_active; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_creators_is_active ON public.creators USING btree (is_active);


--
-- TOC entry 5957 (class 1259 OID 19124)
-- Name: ix_creators_platform; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_creators_platform ON public.creators USING btree (platform);


--
-- TOC entry 5958 (class 1259 OID 19132)
-- Name: ix_creators_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_creators_tenant_id ON public.creators USING btree (tenant_id);


--
-- TOC entry 5959 (class 1259 OID 19125)
-- Name: ix_creators_uuid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_creators_uuid ON public.creators USING btree (uuid);


--
-- TOC entry 6036 (class 1259 OID 19714)
-- Name: ix_deal_comments_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_deal_comments_created_at ON public.deal_comments USING btree (created_at);


--
-- TOC entry 6037 (class 1259 OID 19715)
-- Name: ix_deal_comments_deal_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_deal_comments_deal_id ON public.deal_comments USING btree (deal_id);


--
-- TOC entry 6038 (class 1259 OID 19716)
-- Name: ix_deal_comments_deliverable_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_deal_comments_deliverable_id ON public.deal_comments USING btree (deliverable_id);


--
-- TOC entry 6039 (class 1259 OID 19713)
-- Name: ix_deal_comments_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_deal_comments_id ON public.deal_comments USING btree (id);


--
-- TOC entry 6009 (class 1259 OID 19612)
-- Name: ix_deal_deliverables_deal_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_deal_deliverables_deal_id ON public.deal_deliverables USING btree (deal_id);


--
-- TOC entry 6010 (class 1259 OID 19614)
-- Name: ix_deal_deliverables_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_deal_deliverables_id ON public.deal_deliverables USING btree (id);


--
-- TOC entry 6011 (class 1259 OID 19613)
-- Name: ix_deal_deliverables_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_deal_deliverables_status ON public.deal_deliverables USING btree (status);


--
-- TOC entry 6012 (class 1259 OID 19611)
-- Name: ix_deal_deliverables_uuid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_deal_deliverables_uuid ON public.deal_deliverables USING btree (uuid);


--
-- TOC entry 6019 (class 1259 OID 19639)
-- Name: ix_deal_invoices_deal_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_deal_invoices_deal_id ON public.deal_invoices USING btree (deal_id);


--
-- TOC entry 6020 (class 1259 OID 19637)
-- Name: ix_deal_invoices_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_deal_invoices_id ON public.deal_invoices USING btree (id);


--
-- TOC entry 6021 (class 1259 OID 19638)
-- Name: ix_deal_invoices_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_deal_invoices_status ON public.deal_invoices USING btree (status);


--
-- TOC entry 6202 (class 1259 OID 20424)
-- Name: ix_deal_stage_history_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_deal_stage_history_id ON public.deal_stage_history USING btree (id);


--
-- TOC entry 6203 (class 1259 OID 20423)
-- Name: ix_deal_stage_history_stage; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_deal_stage_history_stage ON public.deal_stage_history USING btree (stage);


--
-- TOC entry 6204 (class 1259 OID 20425)
-- Name: ix_deal_stage_history_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_deal_stage_history_tenant_id ON public.deal_stage_history USING btree (tenant_id);


--
-- TOC entry 6062 (class 1259 OID 19845)
-- Name: ix_edu_batches_branch_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_edu_batches_branch_id ON public.edu_batches USING btree (branch_id);


--
-- TOC entry 6063 (class 1259 OID 19846)
-- Name: ix_edu_batches_course_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_edu_batches_course_id ON public.edu_batches USING btree (course_id);


--
-- TOC entry 6064 (class 1259 OID 19843)
-- Name: ix_edu_batches_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_edu_batches_id ON public.edu_batches USING btree (id);


--
-- TOC entry 6065 (class 1259 OID 19841)
-- Name: ix_edu_batches_setup_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_edu_batches_setup_id ON public.edu_batches USING btree (setup_id);


--
-- TOC entry 6066 (class 1259 OID 19842)
-- Name: ix_edu_batches_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_edu_batches_tenant_id ON public.edu_batches USING btree (tenant_id);


--
-- TOC entry 6067 (class 1259 OID 19844)
-- Name: ix_edu_batches_uuid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_edu_batches_uuid ON public.edu_batches USING btree (uuid);


--
-- TOC entry 6050 (class 1259 OID 19775)
-- Name: ix_edu_branches_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_edu_branches_id ON public.edu_branches USING btree (id);


--
-- TOC entry 6051 (class 1259 OID 19778)
-- Name: ix_edu_branches_setup_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_edu_branches_setup_id ON public.edu_branches USING btree (setup_id);


--
-- TOC entry 6052 (class 1259 OID 19777)
-- Name: ix_edu_branches_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_edu_branches_tenant_id ON public.edu_branches USING btree (tenant_id);


--
-- TOC entry 6053 (class 1259 OID 19776)
-- Name: ix_edu_branches_uuid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_edu_branches_uuid ON public.edu_branches USING btree (uuid);


--
-- TOC entry 6056 (class 1259 OID 19807)
-- Name: ix_edu_courses_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_edu_courses_id ON public.edu_courses USING btree (id);


--
-- TOC entry 6057 (class 1259 OID 19806)
-- Name: ix_edu_courses_setup_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_edu_courses_setup_id ON public.edu_courses USING btree (setup_id);


--
-- TOC entry 6058 (class 1259 OID 19804)
-- Name: ix_edu_courses_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_edu_courses_tenant_id ON public.edu_courses USING btree (tenant_id);


--
-- TOC entry 6059 (class 1259 OID 19805)
-- Name: ix_edu_courses_uuid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_edu_courses_uuid ON public.edu_courses USING btree (uuid);


--
-- TOC entry 6042 (class 1259 OID 19749)
-- Name: ix_education_setups_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_education_setups_created_at ON public.education_setups USING btree (created_at);


--
-- TOC entry 6043 (class 1259 OID 19746)
-- Name: ix_education_setups_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_education_setups_id ON public.education_setups USING btree (id);


--
-- TOC entry 6044 (class 1259 OID 19745)
-- Name: ix_education_setups_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_education_setups_status ON public.education_setups USING btree (status);


--
-- TOC entry 6045 (class 1259 OID 19744)
-- Name: ix_education_setups_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_education_setups_tenant_id ON public.education_setups USING btree (tenant_id);


--
-- TOC entry 6046 (class 1259 OID 19747)
-- Name: ix_education_setups_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_education_setups_user_id ON public.education_setups USING btree (user_id);


--
-- TOC entry 6047 (class 1259 OID 19748)
-- Name: ix_education_setups_uuid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_education_setups_uuid ON public.education_setups USING btree (uuid);


--
-- TOC entry 5761 (class 1259 OID 17922)
-- Name: ix_industries_category; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_industries_category ON public.industries USING btree (category);


--
-- TOC entry 5762 (class 1259 OID 17882)
-- Name: ix_industries_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_industries_id ON public.industries USING btree (id);


--
-- TOC entry 5763 (class 1259 OID 17881)
-- Name: ix_industries_is_active; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_industries_is_active ON public.industries USING btree (is_active);


--
-- TOC entry 5764 (class 1259 OID 17880)
-- Name: ix_industries_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_industries_key ON public.industries USING btree (key);


--
-- TOC entry 5765 (class 1259 OID 17921)
-- Name: ix_industries_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_industries_status ON public.industries USING btree (status);


--
-- TOC entry 6218 (class 1259 OID 20493)
-- Name: ix_industry_workspaces_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_industry_workspaces_id ON public.industry_workspaces USING btree (id);


--
-- TOC entry 6219 (class 1259 OID 20491)
-- Name: ix_industry_workspaces_is_active; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_industry_workspaces_is_active ON public.industry_workspaces USING btree (is_active);


--
-- TOC entry 6220 (class 1259 OID 20492)
-- Name: ix_industry_workspaces_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_industry_workspaces_tenant_id ON public.industry_workspaces USING btree (tenant_id);


--
-- TOC entry 6207 (class 1259 OID 20442)
-- Name: ix_invoices_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_invoices_id ON public.invoices USING btree (id);


--
-- TOC entry 6208 (class 1259 OID 20444)
-- Name: ix_invoices_number; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_invoices_number ON public.invoices USING btree (number);


--
-- TOC entry 6209 (class 1259 OID 20443)
-- Name: ix_invoices_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_invoices_tenant_id ON public.invoices USING btree (tenant_id);


--
-- TOC entry 5776 (class 1259 OID 17977)
-- Name: ix_it_project_tenant_created; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_it_project_tenant_created ON public.it_projects USING btree (tenant_id, created_at);


--
-- TOC entry 5777 (class 1259 OID 17972)
-- Name: ix_it_project_tenant_stage; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_it_project_tenant_stage ON public.it_projects USING btree (tenant_id, stage);


--
-- TOC entry 5778 (class 1259 OID 17969)
-- Name: ix_it_projects_client_email; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_it_projects_client_email ON public.it_projects USING btree (client_email);


--
-- TOC entry 5779 (class 1259 OID 17974)
-- Name: ix_it_projects_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_it_projects_created_at ON public.it_projects USING btree (created_at);


--
-- TOC entry 5780 (class 1259 OID 17975)
-- Name: ix_it_projects_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_it_projects_id ON public.it_projects USING btree (id);


--
-- TOC entry 5781 (class 1259 OID 17976)
-- Name: ix_it_projects_lead_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_it_projects_lead_id ON public.it_projects USING btree (lead_id);


--
-- TOC entry 5782 (class 1259 OID 17973)
-- Name: ix_it_projects_name; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_it_projects_name ON public.it_projects USING btree (name);


--
-- TOC entry 5783 (class 1259 OID 17971)
-- Name: ix_it_projects_owner_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_it_projects_owner_id ON public.it_projects USING btree (owner_id);


--
-- TOC entry 5784 (class 1259 OID 17968)
-- Name: ix_it_projects_stage; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_it_projects_stage ON public.it_projects USING btree (stage);


--
-- TOC entry 5785 (class 1259 OID 17978)
-- Name: ix_it_projects_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_it_projects_tenant_id ON public.it_projects USING btree (tenant_id);


--
-- TOC entry 5786 (class 1259 OID 17970)
-- Name: ix_it_projects_uuid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_it_projects_uuid ON public.it_projects USING btree (uuid);


--
-- TOC entry 6223 (class 1259 OID 20544)
-- Name: ix_it_proposal_tenant_created; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_it_proposal_tenant_created ON public.it_proposals USING btree (tenant_id, created_at);


--
-- TOC entry 6224 (class 1259 OID 20540)
-- Name: ix_it_proposal_tenant_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_it_proposal_tenant_status ON public.it_proposals USING btree (tenant_id, status);


--
-- TOC entry 6225 (class 1259 OID 20541)
-- Name: ix_it_proposals_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_it_proposals_created_at ON public.it_proposals USING btree (created_at);


--
-- TOC entry 6226 (class 1259 OID 20538)
-- Name: ix_it_proposals_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_it_proposals_id ON public.it_proposals USING btree (id);


--
-- TOC entry 6227 (class 1259 OID 20539)
-- Name: ix_it_proposals_owner_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_it_proposals_owner_id ON public.it_proposals USING btree (owner_id);


--
-- TOC entry 6228 (class 1259 OID 20537)
-- Name: ix_it_proposals_project_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_it_proposals_project_id ON public.it_proposals USING btree (project_id);


--
-- TOC entry 6229 (class 1259 OID 20536)
-- Name: ix_it_proposals_proposal_number; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_it_proposals_proposal_number ON public.it_proposals USING btree (proposal_number);


--
-- TOC entry 6230 (class 1259 OID 20542)
-- Name: ix_it_proposals_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_it_proposals_status ON public.it_proposals USING btree (status);


--
-- TOC entry 6231 (class 1259 OID 20543)
-- Name: ix_it_proposals_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_it_proposals_tenant_id ON public.it_proposals USING btree (tenant_id);


--
-- TOC entry 6232 (class 1259 OID 20535)
-- Name: ix_it_proposals_uuid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_it_proposals_uuid ON public.it_proposals USING btree (uuid);


--
-- TOC entry 5789 (class 1259 OID 18023)
-- Name: ix_it_ticket_project; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_it_ticket_project ON public.it_tickets USING btree (project_id, status);


--
-- TOC entry 5790 (class 1259 OID 18028)
-- Name: ix_it_ticket_tenant_created; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_it_ticket_tenant_created ON public.it_tickets USING btree (tenant_id, created_at);


--
-- TOC entry 5791 (class 1259 OID 18019)
-- Name: ix_it_ticket_tenant_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_it_ticket_tenant_status ON public.it_tickets USING btree (tenant_id, status);


--
-- TOC entry 5792 (class 1259 OID 18020)
-- Name: ix_it_tickets_assignee_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_it_tickets_assignee_id ON public.it_tickets USING btree (assignee_id);


--
-- TOC entry 5793 (class 1259 OID 18025)
-- Name: ix_it_tickets_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_it_tickets_created_at ON public.it_tickets USING btree (created_at);


--
-- TOC entry 5794 (class 1259 OID 18024)
-- Name: ix_it_tickets_due_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_it_tickets_due_date ON public.it_tickets USING btree (due_date);


--
-- TOC entry 5795 (class 1259 OID 18021)
-- Name: ix_it_tickets_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_it_tickets_id ON public.it_tickets USING btree (id);


--
-- TOC entry 5796 (class 1259 OID 18022)
-- Name: ix_it_tickets_priority; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_it_tickets_priority ON public.it_tickets USING btree (priority);


--
-- TOC entry 5797 (class 1259 OID 18018)
-- Name: ix_it_tickets_project_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_it_tickets_project_id ON public.it_tickets USING btree (project_id);


--
-- TOC entry 5798 (class 1259 OID 18030)
-- Name: ix_it_tickets_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_it_tickets_status ON public.it_tickets USING btree (status);


--
-- TOC entry 5799 (class 1259 OID 18026)
-- Name: ix_it_tickets_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_it_tickets_tenant_id ON public.it_tickets USING btree (tenant_id);


--
-- TOC entry 5800 (class 1259 OID 18031)
-- Name: ix_it_tickets_title; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_it_tickets_title ON public.it_tickets USING btree (title);


--
-- TOC entry 5801 (class 1259 OID 18027)
-- Name: ix_it_tickets_type; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_it_tickets_type ON public.it_tickets USING btree (type);


--
-- TOC entry 5802 (class 1259 OID 18029)
-- Name: ix_it_tickets_uuid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_it_tickets_uuid ON public.it_tickets USING btree (uuid);


--
-- TOC entry 5746 (class 1259 OID 17860)
-- Name: ix_landing_events_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_landing_events_created_at ON public.landing_events USING btree (created_at);


--
-- TOC entry 5747 (class 1259 OID 17862)
-- Name: ix_landing_events_event_type; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_landing_events_event_type ON public.landing_events USING btree (event_type);


--
-- TOC entry 5748 (class 1259 OID 17857)
-- Name: ix_landing_events_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_landing_events_id ON public.landing_events USING btree (id);


--
-- TOC entry 5749 (class 1259 OID 17855)
-- Name: ix_landing_events_landing_slug; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_landing_events_landing_slug ON public.landing_events USING btree (landing_slug);


--
-- TOC entry 5750 (class 1259 OID 17858)
-- Name: ix_landing_events_session_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_landing_events_session_id ON public.landing_events USING btree (session_id);


--
-- TOC entry 5751 (class 1259 OID 17865)
-- Name: ix_landing_events_source; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_landing_events_source ON public.landing_events USING btree (source);


--
-- TOC entry 5752 (class 1259 OID 17861)
-- Name: ix_landing_events_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_landing_events_tenant_id ON public.landing_events USING btree (tenant_id);


--
-- TOC entry 5753 (class 1259 OID 17864)
-- Name: ix_landing_events_uuid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_landing_events_uuid ON public.landing_events USING btree (uuid);


--
-- TOC entry 5754 (class 1259 OID 17863)
-- Name: ix_landing_slug_created; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_landing_slug_created ON public.landing_events USING btree (landing_slug, created_at);


--
-- TOC entry 5755 (class 1259 OID 17859)
-- Name: ix_landing_tenant_created; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_landing_tenant_created ON public.landing_events USING btree (tenant_id, created_at);


--
-- TOC entry 5756 (class 1259 OID 17856)
-- Name: ix_landing_tenant_type; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_landing_tenant_type ON public.landing_events USING btree (tenant_id, event_type);


--
-- TOC entry 5868 (class 1259 OID 18739)
-- Name: ix_lead_campaigns_channel_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_lead_campaigns_channel_id ON public.lead_campaigns USING btree (channel_id);


--
-- TOC entry 5869 (class 1259 OID 18740)
-- Name: ix_lead_campaigns_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_lead_campaigns_tenant_id ON public.lead_campaigns USING btree (tenant_id);


--
-- TOC entry 5856 (class 1259 OID 18695)
-- Name: ix_lead_channels_is_active; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_lead_channels_is_active ON public.lead_channels USING btree (is_active);


--
-- TOC entry 5857 (class 1259 OID 18693)
-- Name: ix_lead_channels_slug; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_lead_channels_slug ON public.lead_channels USING btree (slug);


--
-- TOC entry 5858 (class 1259 OID 18694)
-- Name: ix_lead_channels_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_lead_channels_tenant_id ON public.lead_channels USING btree (tenant_id);


--
-- TOC entry 5879 (class 1259 OID 18797)
-- Name: ix_lead_conversions_campaign_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_lead_conversions_campaign_id ON public.lead_conversions USING btree (campaign_id);


--
-- TOC entry 5880 (class 1259 OID 18794)
-- Name: ix_lead_conversions_channel_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_lead_conversions_channel_id ON public.lead_conversions USING btree (channel_id);


--
-- TOC entry 5881 (class 1259 OID 18795)
-- Name: ix_lead_conversions_industry_group; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_lead_conversions_industry_group ON public.lead_conversions USING btree (industry_group);


--
-- TOC entry 5882 (class 1259 OID 18796)
-- Name: ix_lead_conversions_lead_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_lead_conversions_lead_id ON public.lead_conversions USING btree (lead_id);


--
-- TOC entry 5883 (class 1259 OID 18798)
-- Name: ix_lead_conversions_occurred_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_lead_conversions_occurred_at ON public.lead_conversions USING btree (occurred_at);


--
-- TOC entry 5884 (class 1259 OID 18800)
-- Name: ix_lead_conversions_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_lead_conversions_status ON public.lead_conversions USING btree (status);


--
-- TOC entry 5885 (class 1259 OID 18799)
-- Name: ix_lead_conversions_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_lead_conversions_tenant_id ON public.lead_conversions USING btree (tenant_id);


--
-- TOC entry 5665 (class 1259 OID 18885)
-- Name: ix_leads_affiliate_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_leads_affiliate_id ON public.leads USING btree (affiliate_id);


--
-- TOC entry 5666 (class 1259 OID 17493)
-- Name: ix_leads_company_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_leads_company_id ON public.leads USING btree (company_id);


--
-- TOC entry 5667 (class 1259 OID 17492)
-- Name: ix_leads_contact_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_leads_contact_id ON public.leads USING btree (contact_id);


--
-- TOC entry 5668 (class 1259 OID 17497)
-- Name: ix_leads_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_leads_created_at ON public.leads USING btree (created_at);


--
-- TOC entry 5669 (class 1259 OID 17491)
-- Name: ix_leads_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_leads_id ON public.leads USING btree (id);


--
-- TOC entry 5670 (class 1259 OID 17494)
-- Name: ix_leads_phone; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_leads_phone ON public.leads USING btree (phone);


--
-- TOC entry 5671 (class 1259 OID 17495)
-- Name: ix_leads_priority; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_leads_priority ON public.leads USING btree (priority);


--
-- TOC entry 5672 (class 1259 OID 17490)
-- Name: ix_leads_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_leads_status ON public.leads USING btree (status);


--
-- TOC entry 5673 (class 1259 OID 17498)
-- Name: ix_leads_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_leads_tenant_id ON public.leads USING btree (tenant_id);


--
-- TOC entry 5674 (class 1259 OID 17496)
-- Name: ix_leads_uuid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_leads_uuid ON public.leads USING btree (uuid);


--
-- TOC entry 5716 (class 1259 OID 17716)
-- Name: ix_meetings_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_meetings_id ON public.meetings USING btree (id);


--
-- TOC entry 5717 (class 1259 OID 17715)
-- Name: ix_meetings_scheduled_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_meetings_scheduled_at ON public.meetings USING btree (scheduled_at);


--
-- TOC entry 5718 (class 1259 OID 17713)
-- Name: ix_meetings_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_meetings_status ON public.meetings USING btree (status);


--
-- TOC entry 5719 (class 1259 OID 17714)
-- Name: ix_meetings_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_meetings_tenant_id ON public.meetings USING btree (tenant_id);


--
-- TOC entry 5720 (class 1259 OID 17712)
-- Name: ix_meetings_uuid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_meetings_uuid ON public.meetings USING btree (uuid);


--
-- TOC entry 5735 (class 1259 OID 17829)
-- Name: ix_notif_user_created; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_notif_user_created ON public.notifications USING btree (user_id, created_at);


--
-- TOC entry 5736 (class 1259 OID 17826)
-- Name: ix_notif_user_read; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_notif_user_read ON public.notifications USING btree (user_id, is_read);


--
-- TOC entry 5737 (class 1259 OID 17828)
-- Name: ix_notifications_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_notifications_created_at ON public.notifications USING btree (created_at);


--
-- TOC entry 5738 (class 1259 OID 17827)
-- Name: ix_notifications_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_notifications_id ON public.notifications USING btree (id);


--
-- TOC entry 5739 (class 1259 OID 17831)
-- Name: ix_notifications_is_read; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_notifications_is_read ON public.notifications USING btree (is_read);


--
-- TOC entry 5740 (class 1259 OID 17825)
-- Name: ix_notifications_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_notifications_tenant_id ON public.notifications USING btree (tenant_id);


--
-- TOC entry 5741 (class 1259 OID 17824)
-- Name: ix_notifications_type; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_notifications_type ON public.notifications USING btree (type);


--
-- TOC entry 5742 (class 1259 OID 17830)
-- Name: ix_notifications_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_notifications_user_id ON public.notifications USING btree (user_id);


--
-- TOC entry 5743 (class 1259 OID 17832)
-- Name: ix_notifications_uuid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_notifications_uuid ON public.notifications USING btree (uuid);


--
-- TOC entry 5891 (class 1259 OID 18868)
-- Name: ix_pack_configs_archived_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_pack_configs_archived_at ON public.pack_configs USING btree (archived_at);


--
-- TOC entry 5892 (class 1259 OID 18867)
-- Name: ix_pack_configs_group_slug; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_pack_configs_group_slug ON public.pack_configs USING btree (group_slug);


--
-- TOC entry 5893 (class 1259 OID 18864)
-- Name: ix_pack_configs_is_custom; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_pack_configs_is_custom ON public.pack_configs USING btree (is_custom);


--
-- TOC entry 5894 (class 1259 OID 18863)
-- Name: ix_pack_configs_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_pack_configs_key ON public.pack_configs USING btree (group_slug, pack_slug);


--
-- TOC entry 5895 (class 1259 OID 18866)
-- Name: ix_pack_configs_pack_slug; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_pack_configs_pack_slug ON public.pack_configs USING btree (pack_slug);


--
-- TOC entry 5896 (class 1259 OID 18865)
-- Name: ix_pack_configs_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_pack_configs_tenant_id ON public.pack_configs USING btree (tenant_id);


--
-- TOC entry 5844 (class 1259 OID 18639)
-- Name: ix_pack_documents_record_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_pack_documents_record_id ON public.pack_documents USING btree (record_id);


--
-- TOC entry 5845 (class 1259 OID 18638)
-- Name: ix_pack_documents_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_pack_documents_status ON public.pack_documents USING btree (status);


--
-- TOC entry 5848 (class 1259 OID 18656)
-- Name: ix_pack_payments_record_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_pack_payments_record_id ON public.pack_payments USING btree (record_id);


--
-- TOC entry 5849 (class 1259 OID 18657)
-- Name: ix_pack_payments_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_pack_payments_status ON public.pack_payments USING btree (status);


--
-- TOC entry 5833 (class 1259 OID 18615)
-- Name: ix_pack_records_contact_email; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_pack_records_contact_email ON public.pack_records USING btree (contact_email);


--
-- TOC entry 5834 (class 1259 OID 18616)
-- Name: ix_pack_records_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_pack_records_created_at ON public.pack_records USING btree (created_at);


--
-- TOC entry 5835 (class 1259 OID 18613)
-- Name: ix_pack_records_group_slug; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_pack_records_group_slug ON public.pack_records USING btree (group_slug);


--
-- TOC entry 5836 (class 1259 OID 18614)
-- Name: ix_pack_records_owner_email; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_pack_records_owner_email ON public.pack_records USING btree (owner_id, contact_email);


--
-- TOC entry 5837 (class 1259 OID 18611)
-- Name: ix_pack_records_owner_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_pack_records_owner_id ON public.pack_records USING btree (owner_id);


--
-- TOC entry 5838 (class 1259 OID 18612)
-- Name: ix_pack_records_pack_slug; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_pack_records_pack_slug ON public.pack_records USING btree (pack_slug);


--
-- TOC entry 5839 (class 1259 OID 18617)
-- Name: ix_pack_records_stage; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_pack_records_stage ON public.pack_records USING btree (stage);


--
-- TOC entry 5840 (class 1259 OID 18609)
-- Name: ix_pack_records_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_pack_records_tenant_id ON public.pack_records USING btree (tenant_id);


--
-- TOC entry 5841 (class 1259 OID 18610)
-- Name: ix_pack_records_won; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_pack_records_won ON public.pack_records USING btree (won);


--
-- TOC entry 5828 (class 1259 OID 18584)
-- Name: ix_payment_entries_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_payment_entries_id ON public.payment_entries USING btree (id);


--
-- TOC entry 5829 (class 1259 OID 18583)
-- Name: ix_payment_entries_tenant_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_payment_entries_tenant_date ON public.payment_entries USING btree (tenant_id, entry_date);


--
-- TOC entry 5830 (class 1259 OID 18582)
-- Name: ix_payment_entries_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_payment_entries_tenant_id ON public.payment_entries USING btree (tenant_id);


--
-- TOC entry 5928 (class 1259 OID 19061)
-- Name: ix_payout_accounts_affiliate_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_payout_accounts_affiliate_id ON public.payout_accounts USING btree (affiliate_id);


--
-- TOC entry 5929 (class 1259 OID 19060)
-- Name: ix_payout_accounts_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_payout_accounts_created_at ON public.payout_accounts USING btree (created_at);


--
-- TOC entry 5930 (class 1259 OID 19063)
-- Name: ix_payout_accounts_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_payout_accounts_id ON public.payout_accounts USING btree (id);


--
-- TOC entry 5931 (class 1259 OID 19059)
-- Name: ix_payout_accounts_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_payout_accounts_tenant_id ON public.payout_accounts USING btree (tenant_id);


--
-- TOC entry 5932 (class 1259 OID 19065)
-- Name: ix_payout_accounts_tenant_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_payout_accounts_tenant_user ON public.payout_accounts USING btree (tenant_id, user_id);


--
-- TOC entry 5933 (class 1259 OID 19062)
-- Name: ix_payout_accounts_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_payout_accounts_user_id ON public.payout_accounts USING btree (user_id);


--
-- TOC entry 5934 (class 1259 OID 19064)
-- Name: ix_payout_accounts_uuid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_payout_accounts_uuid ON public.payout_accounts USING btree (uuid);


--
-- TOC entry 5937 (class 1259 OID 19100)
-- Name: ix_payout_transfers_account_created; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_payout_transfers_account_created ON public.payout_transfers USING btree (account_id, created_at);


--
-- TOC entry 5938 (class 1259 OID 19101)
-- Name: ix_payout_transfers_account_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_payout_transfers_account_id ON public.payout_transfers USING btree (account_id);


--
-- TOC entry 5939 (class 1259 OID 19098)
-- Name: ix_payout_transfers_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_payout_transfers_created_at ON public.payout_transfers USING btree (created_at);


--
-- TOC entry 5940 (class 1259 OID 19102)
-- Name: ix_payout_transfers_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_payout_transfers_id ON public.payout_transfers USING btree (id);


--
-- TOC entry 5941 (class 1259 OID 19097)
-- Name: ix_payout_transfers_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_payout_transfers_tenant_id ON public.payout_transfers USING btree (tenant_id);


--
-- TOC entry 5942 (class 1259 OID 19099)
-- Name: ix_payout_transfers_utr; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_payout_transfers_utr ON public.payout_transfers USING btree (utr);


--
-- TOC entry 5943 (class 1259 OID 19096)
-- Name: ix_payout_transfers_uuid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_payout_transfers_uuid ON public.payout_transfers USING btree (uuid);


--
-- TOC entry 5899 (class 1259 OID 18915)
-- Name: ix_proposal_events_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_proposal_events_created_at ON public.proposal_events USING btree (created_at);


--
-- TOC entry 5900 (class 1259 OID 18916)
-- Name: ix_proposal_events_event_type; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_proposal_events_event_type ON public.proposal_events USING btree (event_type);


--
-- TOC entry 5901 (class 1259 OID 18912)
-- Name: ix_proposal_events_proposal_created; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_proposal_events_proposal_created ON public.proposal_events USING btree (proposal_id, created_at);


--
-- TOC entry 5902 (class 1259 OID 18913)
-- Name: ix_proposal_events_proposal_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_proposal_events_proposal_id ON public.proposal_events USING btree (proposal_id);


--
-- TOC entry 5903 (class 1259 OID 18914)
-- Name: ix_proposal_events_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_proposal_events_tenant_id ON public.proposal_events USING btree (tenant_id);


--
-- TOC entry 5646 (class 1259 OID 17383)
-- Name: ix_proposal_templates_category; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_proposal_templates_category ON public.proposal_templates USING btree (category);


--
-- TOC entry 5647 (class 1259 OID 17384)
-- Name: ix_proposal_templates_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_proposal_templates_id ON public.proposal_templates USING btree (id);


--
-- TOC entry 5648 (class 1259 OID 17385)
-- Name: ix_proposal_templates_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_proposal_templates_tenant_id ON public.proposal_templates USING btree (tenant_id);


--
-- TOC entry 5689 (class 1259 OID 17578)
-- Name: ix_proposals_approval_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_proposals_approval_status ON public.proposals USING btree (approval_status);


--
-- TOC entry 5690 (class 1259 OID 17574)
-- Name: ix_proposals_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_proposals_created_at ON public.proposals USING btree (created_at);


--
-- TOC entry 5691 (class 1259 OID 17579)
-- Name: ix_proposals_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_proposals_id ON public.proposals USING btree (id);


--
-- TOC entry 5692 (class 1259 OID 20546)
-- Name: ix_proposals_industry; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_proposals_industry ON public.proposals USING btree (industry);


--
-- TOC entry 5693 (class 1259 OID 17580)
-- Name: ix_proposals_lead_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_proposals_lead_id ON public.proposals USING btree (lead_id);


--
-- TOC entry 5694 (class 1259 OID 17575)
-- Name: ix_proposals_pipeline_stage; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_proposals_pipeline_stage ON public.proposals USING btree (pipeline_stage);


--
-- TOC entry 5695 (class 1259 OID 17582)
-- Name: ix_proposals_public_token; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_proposals_public_token ON public.proposals USING btree (public_token);


--
-- TOC entry 5696 (class 1259 OID 17581)
-- Name: ix_proposals_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_proposals_status ON public.proposals USING btree (status);


--
-- TOC entry 5697 (class 1259 OID 17577)
-- Name: ix_proposals_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_proposals_tenant_id ON public.proposals USING btree (tenant_id);


--
-- TOC entry 5698 (class 1259 OID 20547)
-- Name: ix_proposals_tenant_industry; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_proposals_tenant_industry ON public.proposals USING btree (tenant_id, industry);


--
-- TOC entry 5699 (class 1259 OID 17576)
-- Name: ix_proposals_uuid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_proposals_uuid ON public.proposals USING btree (uuid);


--
-- TOC entry 6118 (class 1259 OID 19999)
-- Name: ix_re_assignment_rules_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_assignment_rules_created_at ON public.re_assignment_rules USING btree (created_at);


--
-- TOC entry 6119 (class 1259 OID 20000)
-- Name: ix_re_assignment_rules_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_assignment_rules_id ON public.re_assignment_rules USING btree (id);


--
-- TOC entry 6120 (class 1259 OID 19997)
-- Name: ix_re_assignment_rules_priority; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_assignment_rules_priority ON public.re_assignment_rules USING btree (priority);


--
-- TOC entry 6121 (class 1259 OID 19998)
-- Name: ix_re_assignment_rules_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_assignment_rules_tenant_id ON public.re_assignment_rules USING btree (tenant_id);


--
-- TOC entry 6112 (class 1259 OID 19967)
-- Name: ix_re_channel_partners_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_channel_partners_created_at ON public.re_channel_partners USING btree (created_at);


--
-- TOC entry 6113 (class 1259 OID 19964)
-- Name: ix_re_channel_partners_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_channel_partners_id ON public.re_channel_partners USING btree (id);


--
-- TOC entry 6114 (class 1259 OID 19966)
-- Name: ix_re_channel_partners_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_channel_partners_tenant_id ON public.re_channel_partners USING btree (tenant_id);


--
-- TOC entry 6115 (class 1259 OID 19965)
-- Name: ix_re_channel_partners_uuid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_re_channel_partners_uuid ON public.re_channel_partners USING btree (uuid);


--
-- TOC entry 6077 (class 1259 OID 19909)
-- Name: ix_re_clients_agent_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_clients_agent_id ON public.re_clients USING btree (agent_id);


--
-- TOC entry 6078 (class 1259 OID 19898)
-- Name: ix_re_clients_assigned_team; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_clients_assigned_team ON public.re_clients USING btree (assigned_team);


--
-- TOC entry 6079 (class 1259 OID 19900)
-- Name: ix_re_clients_budget_max; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_clients_budget_max ON public.re_clients USING btree (budget_max);


--
-- TOC entry 6080 (class 1259 OID 19907)
-- Name: ix_re_clients_budget_min; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_clients_budget_min ON public.re_clients USING btree (budget_min);


--
-- TOC entry 6081 (class 1259 OID 19903)
-- Name: ix_re_clients_channel_partner_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_clients_channel_partner_id ON public.re_clients USING btree (channel_partner_id);


--
-- TOC entry 6082 (class 1259 OID 19895)
-- Name: ix_re_clients_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_clients_created_at ON public.re_clients USING btree (created_at);


--
-- TOC entry 6083 (class 1259 OID 19899)
-- Name: ix_re_clients_email; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_clients_email ON public.re_clients USING btree (email);


--
-- TOC entry 6084 (class 1259 OID 19908)
-- Name: ix_re_clients_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_clients_id ON public.re_clients USING btree (id);


--
-- TOC entry 6085 (class 1259 OID 19902)
-- Name: ix_re_clients_intent; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_clients_intent ON public.re_clients USING btree (intent);


--
-- TOC entry 6086 (class 1259 OID 19905)
-- Name: ix_re_clients_kyc_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_clients_kyc_status ON public.re_clients USING btree (kyc_status);


--
-- TOC entry 6087 (class 1259 OID 19906)
-- Name: ix_re_clients_phone; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_clients_phone ON public.re_clients USING btree (phone);


--
-- TOC entry 6088 (class 1259 OID 19896)
-- Name: ix_re_clients_preferred_city; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_clients_preferred_city ON public.re_clients USING btree (preferred_city);


--
-- TOC entry 6089 (class 1259 OID 19910)
-- Name: ix_re_clients_source; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_clients_source ON public.re_clients USING btree (source);


--
-- TOC entry 6090 (class 1259 OID 19894)
-- Name: ix_re_clients_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_clients_status ON public.re_clients USING btree (status);


--
-- TOC entry 6091 (class 1259 OID 19904)
-- Name: ix_re_clients_temperature; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_clients_temperature ON public.re_clients USING btree (temperature);


--
-- TOC entry 6092 (class 1259 OID 19901)
-- Name: ix_re_clients_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_clients_tenant_id ON public.re_clients USING btree (tenant_id);


--
-- TOC entry 6093 (class 1259 OID 19897)
-- Name: ix_re_clients_uuid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_re_clients_uuid ON public.re_clients USING btree (uuid);


--
-- TOC entry 6180 (class 1259 OID 20281)
-- Name: ix_re_commissions_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_commissions_created_at ON public.re_commissions USING btree (created_at);


--
-- TOC entry 6181 (class 1259 OID 20284)
-- Name: ix_re_commissions_deal_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_commissions_deal_id ON public.re_commissions USING btree (deal_id);


--
-- TOC entry 6182 (class 1259 OID 20280)
-- Name: ix_re_commissions_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_commissions_id ON public.re_commissions USING btree (id);


--
-- TOC entry 6183 (class 1259 OID 20283)
-- Name: ix_re_commissions_partner_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_commissions_partner_id ON public.re_commissions USING btree (partner_id);


--
-- TOC entry 6184 (class 1259 OID 20282)
-- Name: ix_re_commissions_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_commissions_status ON public.re_commissions USING btree (status);


--
-- TOC entry 6185 (class 1259 OID 20285)
-- Name: ix_re_commissions_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_commissions_tenant_id ON public.re_commissions USING btree (tenant_id);


--
-- TOC entry 6096 (class 1259 OID 19937)
-- Name: ix_re_deals_agent_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_deals_agent_id ON public.re_deals USING btree (agent_id);


--
-- TOC entry 6097 (class 1259 OID 19927)
-- Name: ix_re_deals_buyer_email; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_deals_buyer_email ON public.re_deals USING btree (buyer_email);


--
-- TOC entry 6098 (class 1259 OID 19928)
-- Name: ix_re_deals_buyer_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_deals_buyer_user_id ON public.re_deals USING btree (buyer_user_id);


--
-- TOC entry 6099 (class 1259 OID 19925)
-- Name: ix_re_deals_channel_partner_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_deals_channel_partner_id ON public.re_deals USING btree (channel_partner_id);


--
-- TOC entry 6100 (class 1259 OID 19931)
-- Name: ix_re_deals_client_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_deals_client_id ON public.re_deals USING btree (client_id);


--
-- TOC entry 6101 (class 1259 OID 19936)
-- Name: ix_re_deals_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_deals_created_at ON public.re_deals USING btree (created_at);


--
-- TOC entry 6102 (class 1259 OID 19932)
-- Name: ix_re_deals_doc_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_deals_doc_status ON public.re_deals USING btree (doc_status);


--
-- TOC entry 6103 (class 1259 OID 19934)
-- Name: ix_re_deals_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_deals_id ON public.re_deals USING btree (id);


--
-- TOC entry 6104 (class 1259 OID 19933)
-- Name: ix_re_deals_owner_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_deals_owner_id ON public.re_deals USING btree (owner_id);


--
-- TOC entry 6105 (class 1259 OID 19929)
-- Name: ix_re_deals_project_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_deals_project_id ON public.re_deals USING btree (project_id);


--
-- TOC entry 6106 (class 1259 OID 19930)
-- Name: ix_re_deals_property_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_deals_property_id ON public.re_deals USING btree (property_id);


--
-- TOC entry 6107 (class 1259 OID 19935)
-- Name: ix_re_deals_stage; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_deals_stage ON public.re_deals USING btree (stage);


--
-- TOC entry 6108 (class 1259 OID 19926)
-- Name: ix_re_deals_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_deals_tenant_id ON public.re_deals USING btree (tenant_id);


--
-- TOC entry 6109 (class 1259 OID 19938)
-- Name: ix_re_deals_uuid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_re_deals_uuid ON public.re_deals USING btree (uuid);


--
-- TOC entry 6158 (class 1259 OID 20166)
-- Name: ix_re_documents_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_documents_created_at ON public.re_documents USING btree (created_at);


--
-- TOC entry 6159 (class 1259 OID 20163)
-- Name: ix_re_documents_deal_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_documents_deal_id ON public.re_documents USING btree (deal_id);


--
-- TOC entry 6160 (class 1259 OID 20162)
-- Name: ix_re_documents_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_documents_id ON public.re_documents USING btree (id);


--
-- TOC entry 6161 (class 1259 OID 20164)
-- Name: ix_re_documents_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_documents_status ON public.re_documents USING btree (status);


--
-- TOC entry 6162 (class 1259 OID 20165)
-- Name: ix_re_documents_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_documents_tenant_id ON public.re_documents USING btree (tenant_id);


--
-- TOC entry 6139 (class 1259 OID 20075)
-- Name: ix_re_followups_client_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_followups_client_id ON public.re_followups USING btree (client_id);


--
-- TOC entry 6140 (class 1259 OID 20078)
-- Name: ix_re_followups_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_followups_created_at ON public.re_followups USING btree (created_at);


--
-- TOC entry 6141 (class 1259 OID 20079)
-- Name: ix_re_followups_done; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_followups_done ON public.re_followups USING btree (done);


--
-- TOC entry 6142 (class 1259 OID 20074)
-- Name: ix_re_followups_due_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_followups_due_at ON public.re_followups USING btree (due_at);


--
-- TOC entry 6143 (class 1259 OID 20076)
-- Name: ix_re_followups_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_followups_id ON public.re_followups USING btree (id);


--
-- TOC entry 6144 (class 1259 OID 20073)
-- Name: ix_re_followups_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_followups_tenant_id ON public.re_followups USING btree (tenant_id);


--
-- TOC entry 6145 (class 1259 OID 20077)
-- Name: ix_re_followups_uuid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_re_followups_uuid ON public.re_followups USING btree (uuid);


--
-- TOC entry 6174 (class 1259 OID 20243)
-- Name: ix_re_loans_deal_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_loans_deal_id ON public.re_loans USING btree (deal_id);


--
-- TOC entry 6175 (class 1259 OID 20244)
-- Name: ix_re_loans_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_loans_id ON public.re_loans USING btree (id);


--
-- TOC entry 6176 (class 1259 OID 20241)
-- Name: ix_re_loans_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_loans_status ON public.re_loans USING btree (status);


--
-- TOC entry 6177 (class 1259 OID 20242)
-- Name: ix_re_loans_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_loans_tenant_id ON public.re_loans USING btree (tenant_id);


--
-- TOC entry 6167 (class 1259 OID 20205)
-- Name: ix_re_negotiations_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_negotiations_created_at ON public.re_negotiations USING btree (created_at);


--
-- TOC entry 6168 (class 1259 OID 20204)
-- Name: ix_re_negotiations_deal_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_negotiations_deal_id ON public.re_negotiations USING btree (deal_id);


--
-- TOC entry 6169 (class 1259 OID 20202)
-- Name: ix_re_negotiations_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_negotiations_id ON public.re_negotiations USING btree (id);


--
-- TOC entry 6170 (class 1259 OID 20203)
-- Name: ix_re_negotiations_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_negotiations_status ON public.re_negotiations USING btree (status);


--
-- TOC entry 6171 (class 1259 OID 20201)
-- Name: ix_re_negotiations_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_negotiations_tenant_id ON public.re_negotiations USING btree (tenant_id);


--
-- TOC entry 6148 (class 1259 OID 20119)
-- Name: ix_re_payment_schedule_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_payment_schedule_created_at ON public.re_payment_schedule USING btree (created_at);


--
-- TOC entry 6149 (class 1259 OID 20124)
-- Name: ix_re_payment_schedule_deal_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_payment_schedule_deal_id ON public.re_payment_schedule USING btree (deal_id);


--
-- TOC entry 6150 (class 1259 OID 20120)
-- Name: ix_re_payment_schedule_due_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_payment_schedule_due_date ON public.re_payment_schedule USING btree (due_date);


--
-- TOC entry 6151 (class 1259 OID 20123)
-- Name: ix_re_payment_schedule_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_payment_schedule_id ON public.re_payment_schedule USING btree (id);


--
-- TOC entry 6152 (class 1259 OID 20122)
-- Name: ix_re_payment_schedule_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_payment_schedule_status ON public.re_payment_schedule USING btree (status);


--
-- TOC entry 6153 (class 1259 OID 20121)
-- Name: ix_re_payment_schedule_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_payment_schedule_tenant_id ON public.re_payment_schedule USING btree (tenant_id);


--
-- TOC entry 6068 (class 1259 OID 19876)
-- Name: ix_re_projects_city; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_projects_city ON public.re_projects USING btree (city);


--
-- TOC entry 6069 (class 1259 OID 19878)
-- Name: ix_re_projects_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_projects_created_at ON public.re_projects USING btree (created_at);


--
-- TOC entry 6070 (class 1259 OID 19877)
-- Name: ix_re_projects_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_projects_id ON public.re_projects USING btree (id);


--
-- TOC entry 6071 (class 1259 OID 19872)
-- Name: ix_re_projects_owner_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_projects_owner_id ON public.re_projects USING btree (owner_id);


--
-- TOC entry 6072 (class 1259 OID 19874)
-- Name: ix_re_projects_rera_number; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_projects_rera_number ON public.re_projects USING btree (rera_number);


--
-- TOC entry 6073 (class 1259 OID 19875)
-- Name: ix_re_projects_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_projects_tenant_id ON public.re_projects USING btree (tenant_id);


--
-- TOC entry 6074 (class 1259 OID 19873)
-- Name: ix_re_projects_uuid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_re_projects_uuid ON public.re_projects USING btree (uuid);


--
-- TOC entry 6124 (class 1259 OID 20037)
-- Name: ix_re_properties_bhk; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_properties_bhk ON public.re_properties USING btree (bhk);


--
-- TOC entry 6125 (class 1259 OID 20040)
-- Name: ix_re_properties_city; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_properties_city ON public.re_properties USING btree (city);


--
-- TOC entry 6126 (class 1259 OID 20038)
-- Name: ix_re_properties_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_properties_created_at ON public.re_properties USING btree (created_at);


--
-- TOC entry 6127 (class 1259 OID 20036)
-- Name: ix_re_properties_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_properties_id ON public.re_properties USING btree (id);


--
-- TOC entry 6128 (class 1259 OID 20035)
-- Name: ix_re_properties_inventory_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_properties_inventory_status ON public.re_properties USING btree (inventory_status);


--
-- TOC entry 6129 (class 1259 OID 20039)
-- Name: ix_re_properties_owner_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_properties_owner_id ON public.re_properties USING btree (owner_id);


--
-- TOC entry 6130 (class 1259 OID 20031)
-- Name: ix_re_properties_price; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_properties_price ON public.re_properties USING btree (price);


--
-- TOC entry 6131 (class 1259 OID 20033)
-- Name: ix_re_properties_project_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_properties_project_id ON public.re_properties USING btree (project_id);


--
-- TOC entry 6132 (class 1259 OID 20034)
-- Name: ix_re_properties_property_type; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_properties_property_type ON public.re_properties USING btree (property_type);


--
-- TOC entry 6133 (class 1259 OID 20042)
-- Name: ix_re_properties_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_properties_status ON public.re_properties USING btree (status);


--
-- TOC entry 6134 (class 1259 OID 20043)
-- Name: ix_re_properties_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_properties_tenant_id ON public.re_properties USING btree (tenant_id);


--
-- TOC entry 6135 (class 1259 OID 20032)
-- Name: ix_re_properties_unit_no; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_properties_unit_no ON public.re_properties USING btree (unit_no);


--
-- TOC entry 6136 (class 1259 OID 20041)
-- Name: ix_re_properties_uuid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_re_properties_uuid ON public.re_properties USING btree (uuid);


--
-- TOC entry 6188 (class 1259 OID 20330)
-- Name: ix_re_site_visits_client_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_site_visits_client_id ON public.re_site_visits USING btree (client_id);


--
-- TOC entry 6189 (class 1259 OID 20332)
-- Name: ix_re_site_visits_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_site_visits_created_at ON public.re_site_visits USING btree (created_at);


--
-- TOC entry 6190 (class 1259 OID 20337)
-- Name: ix_re_site_visits_deal_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_site_visits_deal_id ON public.re_site_visits USING btree (deal_id);


--
-- TOC entry 6191 (class 1259 OID 20331)
-- Name: ix_re_site_visits_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_site_visits_id ON public.re_site_visits USING btree (id);


--
-- TOC entry 6192 (class 1259 OID 20338)
-- Name: ix_re_site_visits_project_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_site_visits_project_id ON public.re_site_visits USING btree (project_id);


--
-- TOC entry 6193 (class 1259 OID 20339)
-- Name: ix_re_site_visits_property_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_site_visits_property_id ON public.re_site_visits USING btree (property_id);


--
-- TOC entry 6194 (class 1259 OID 20333)
-- Name: ix_re_site_visits_scheduled_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_site_visits_scheduled_at ON public.re_site_visits USING btree (scheduled_at);


--
-- TOC entry 6195 (class 1259 OID 20334)
-- Name: ix_re_site_visits_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_site_visits_status ON public.re_site_visits USING btree (status);


--
-- TOC entry 6196 (class 1259 OID 20336)
-- Name: ix_re_site_visits_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_re_site_visits_tenant_id ON public.re_site_visits USING btree (tenant_id);


--
-- TOC entry 6197 (class 1259 OID 20335)
-- Name: ix_re_site_visits_uuid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_re_site_visits_uuid ON public.re_site_visits USING btree (uuid);


--
-- TOC entry 5803 (class 1259 OID 18066)
-- Name: ix_role_change_history_actor_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_role_change_history_actor_id ON public.role_change_history USING btree (actor_id);


--
-- TOC entry 5804 (class 1259 OID 18065)
-- Name: ix_role_change_history_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_role_change_history_created_at ON public.role_change_history USING btree (created_at);


--
-- TOC entry 5805 (class 1259 OID 18069)
-- Name: ix_role_change_history_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_role_change_history_id ON public.role_change_history USING btree (id);


--
-- TOC entry 5806 (class 1259 OID 18071)
-- Name: ix_role_change_history_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_role_change_history_tenant_id ON public.role_change_history USING btree (tenant_id);


--
-- TOC entry 5807 (class 1259 OID 18067)
-- Name: ix_role_change_history_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_role_change_history_user_id ON public.role_change_history USING btree (user_id);


--
-- TOC entry 5808 (class 1259 OID 18064)
-- Name: ix_role_change_history_uuid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_role_change_history_uuid ON public.role_change_history USING btree (uuid);


--
-- TOC entry 5809 (class 1259 OID 18068)
-- Name: ix_role_change_tenant_created; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_role_change_tenant_created ON public.role_change_history USING btree (tenant_id, created_at);


--
-- TOC entry 5810 (class 1259 OID 18070)
-- Name: ix_role_change_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_role_change_user ON public.role_change_history USING btree (user_id, created_at);


--
-- TOC entry 5727 (class 1259 OID 17764)
-- Name: ix_task_attachments_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_task_attachments_id ON public.task_attachments USING btree (id);


--
-- TOC entry 5728 (class 1259 OID 17765)
-- Name: ix_task_attachments_task_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_task_attachments_task_id ON public.task_attachments USING btree (task_id);


--
-- TOC entry 5702 (class 1259 OID 17628)
-- Name: ix_tasks_due_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_tasks_due_date ON public.tasks USING btree (due_date);


--
-- TOC entry 5703 (class 1259 OID 17632)
-- Name: ix_tasks_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_tasks_id ON public.tasks USING btree (id);


--
-- TOC entry 5704 (class 1259 OID 17630)
-- Name: ix_tasks_lead_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_tasks_lead_id ON public.tasks USING btree (lead_id);


--
-- TOC entry 5705 (class 1259 OID 17631)
-- Name: ix_tasks_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_tasks_status ON public.tasks USING btree (status);


--
-- TOC entry 5706 (class 1259 OID 17629)
-- Name: ix_tasks_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_tasks_tenant_id ON public.tasks USING btree (tenant_id);


--
-- TOC entry 5707 (class 1259 OID 17627)
-- Name: ix_tasks_uuid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_tasks_uuid ON public.tasks USING btree (uuid);


--
-- TOC entry 5766 (class 1259 OID 17917)
-- Name: ix_tenant_industries_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_tenant_industries_id ON public.tenant_industries USING btree (id);


--
-- TOC entry 5767 (class 1259 OID 17916)
-- Name: ix_tenant_industries_industry_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_tenant_industries_industry_id ON public.tenant_industries USING btree (industry_id);


--
-- TOC entry 5768 (class 1259 OID 17918)
-- Name: ix_tenant_industries_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_tenant_industries_status ON public.tenant_industries USING btree (status);


--
-- TOC entry 5769 (class 1259 OID 17919)
-- Name: ix_tenant_industries_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_tenant_industries_tenant_id ON public.tenant_industries USING btree (tenant_id);


--
-- TOC entry 5770 (class 1259 OID 17914)
-- Name: ix_tenant_industries_uuid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_tenant_industries_uuid ON public.tenant_industries USING btree (uuid);


--
-- TOC entry 5771 (class 1259 OID 17915)
-- Name: ix_tenant_industry_unique; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_tenant_industry_unique ON public.tenant_industries USING btree (tenant_id, industry_id);


--
-- TOC entry 5578 (class 1259 OID 17928)
-- Name: ix_tenants_custom_domain; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_tenants_custom_domain ON public.tenants USING btree (custom_domain) WHERE (custom_domain IS NOT NULL);


--
-- TOC entry 5731 (class 1259 OID 17795)
-- Name: ix_ticket_attachments_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_ticket_attachments_id ON public.ticket_attachments USING btree (id);


--
-- TOC entry 5732 (class 1259 OID 17794)
-- Name: ix_ticket_attachments_ticket_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_ticket_attachments_ticket_id ON public.ticket_attachments USING btree (ticket_id);


--
-- TOC entry 5723 (class 1259 OID 17739)
-- Name: ix_ticket_messages_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_ticket_messages_id ON public.ticket_messages USING btree (id);


--
-- TOC entry 5724 (class 1259 OID 17740)
-- Name: ix_ticket_messages_ticket_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_ticket_messages_ticket_id ON public.ticket_messages USING btree (ticket_id);


--
-- TOC entry 5679 (class 1259 OID 17539)
-- Name: ix_tickets_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_tickets_id ON public.tickets USING btree (id);


--
-- TOC entry 5680 (class 1259 OID 17534)
-- Name: ix_tickets_priority; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_tickets_priority ON public.tickets USING btree (priority);


--
-- TOC entry 5681 (class 1259 OID 17537)
-- Name: ix_tickets_sla_breached; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_tickets_sla_breached ON public.tickets USING btree (sla_breached);


--
-- TOC entry 5682 (class 1259 OID 17536)
-- Name: ix_tickets_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_tickets_status ON public.tickets USING btree (status);


--
-- TOC entry 5683 (class 1259 OID 17535)
-- Name: ix_tickets_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_tickets_tenant_id ON public.tickets USING btree (tenant_id);


--
-- TOC entry 5684 (class 1259 OID 17538)
-- Name: ix_tickets_ticket_number; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_tickets_ticket_number ON public.tickets USING btree (ticket_number);


--
-- TOC entry 5685 (class 1259 OID 17533)
-- Name: ix_tickets_uuid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_tickets_uuid ON public.tickets USING btree (uuid);


--
-- TOC entry 5570 (class 1259 OID 16425)
-- Name: ix_users_email; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_users_email ON public.users USING btree (email);


--
-- TOC entry 5571 (class 1259 OID 16424)
-- Name: ix_users_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_users_id ON public.users USING btree (id);


--
-- TOC entry 5572 (class 1259 OID 16616)
-- Name: ix_users_refresh_token; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_users_refresh_token ON public.users USING btree (refresh_token);


--
-- TOC entry 6247 (class 1259 OID 20651)
-- Name: ix_verification_checks_check_type; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_verification_checks_check_type ON public.verification_checks USING btree (check_type);


--
-- TOC entry 6248 (class 1259 OID 20654)
-- Name: ix_verification_checks_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_verification_checks_created_at ON public.verification_checks USING btree (created_at);


--
-- TOC entry 6249 (class 1259 OID 20656)
-- Name: ix_verification_checks_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_verification_checks_id ON public.verification_checks USING btree (id);


--
-- TOC entry 6250 (class 1259 OID 20655)
-- Name: ix_verification_checks_reference_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_verification_checks_reference_id ON public.verification_checks USING btree (reference_id);


--
-- TOC entry 6251 (class 1259 OID 20653)
-- Name: ix_verification_checks_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_verification_checks_tenant_id ON public.verification_checks USING btree (tenant_id);


--
-- TOC entry 6252 (class 1259 OID 20652)
-- Name: ix_verification_checks_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_verification_checks_user_id ON public.verification_checks USING btree (user_id);


--
-- TOC entry 5852 (class 1259 OID 18674)
-- Name: ix_verifications_record_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_verifications_record_id ON public.verifications USING btree (record_id);


--
-- TOC entry 5853 (class 1259 OID 18673)
-- Name: ix_verifications_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_verifications_status ON public.verifications USING btree (status);


--
-- TOC entry 6238 (class 1259 OID 20611)
-- Name: ix_wallet_transactions_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_wallet_transactions_created_at ON public.wallet_transactions USING btree (created_at);


--
-- TOC entry 6239 (class 1259 OID 20610)
-- Name: ix_wallet_transactions_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_wallet_transactions_id ON public.wallet_transactions USING btree (id);


--
-- TOC entry 6240 (class 1259 OID 20609)
-- Name: ix_wallet_transactions_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_wallet_transactions_tenant_id ON public.wallet_transactions USING btree (tenant_id);


--
-- TOC entry 6241 (class 1259 OID 20608)
-- Name: ix_wallet_transactions_to_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_wallet_transactions_to_user_id ON public.wallet_transactions USING btree (to_user_id);


--
-- TOC entry 6242 (class 1259 OID 20607)
-- Name: ix_wallet_transactions_transaction_type; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_wallet_transactions_transaction_type ON public.wallet_transactions USING btree (transaction_type);


--
-- TOC entry 6233 (class 1259 OID 20573)
-- Name: ix_wallets_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_wallets_id ON public.wallets USING btree (id);


--
-- TOC entry 6234 (class 1259 OID 20575)
-- Name: ix_wallets_tenant_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_wallets_tenant_id ON public.wallets USING btree (tenant_id);


--
-- TOC entry 6235 (class 1259 OID 20574)
-- Name: ix_wallets_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_wallets_user_id ON public.wallets USING btree (user_id);


--
-- TOC entry 5923 (class 1259 OID 19022)
-- Name: ix_workspace_template_library_slug; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_workspace_template_library_slug ON public.workspace_template_library USING btree (slug);


--
-- TOC entry 5924 (class 1259 OID 19024)
-- Name: ix_workspace_template_library_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_workspace_template_library_status ON public.workspace_template_library USING btree (status);


--
-- TOC entry 5925 (class 1259 OID 19023)
-- Name: ix_wtl_status_created; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_wtl_status_created ON public.workspace_template_library USING btree (status, created_at);


--
-- TOC entry 5573 (class 1259 OID 17929)
-- Name: only_one_superadmin; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX only_one_superadmin ON public.users USING btree (role) WHERE ((role)::text = 'super_admin'::text);


--
-- TOC entry 6357 (class 2606 OID 18756)
-- Name: affiliate_payout_requests affiliate_payout_requests_affiliate_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.affiliate_payout_requests
    ADD CONSTRAINT affiliate_payout_requests_affiliate_id_fkey FOREIGN KEY (affiliate_id) REFERENCES public.affiliates(id) ON DELETE CASCADE;


--
-- TOC entry 6358 (class 2606 OID 18841)
-- Name: affiliate_payout_requests affiliate_payout_requests_processed_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.affiliate_payout_requests
    ADD CONSTRAINT affiliate_payout_requests_processed_by_fkey FOREIGN KEY (processed_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6359 (class 2606 OID 18751)
-- Name: affiliate_payout_requests affiliate_payout_requests_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.affiliate_payout_requests
    ADD CONSTRAINT affiliate_payout_requests_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6364 (class 2606 OID 18833)
-- Name: affiliate_settings affiliate_settings_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.affiliate_settings
    ADD CONSTRAINT affiliate_settings_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6354 (class 2606 OID 18707)
-- Name: affiliates affiliates_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.affiliates
    ADD CONSTRAINT affiliates_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6276 (class 2606 OID 17339)
-- Name: audit_logs audit_logs_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6277 (class 2606 OID 17344)
-- Name: audit_logs audit_logs_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6273 (class 2606 OID 17263)
-- Name: automation_logs automation_logs_rule_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.automation_logs
    ADD CONSTRAINT automation_logs_rule_id_fkey FOREIGN KEY (rule_id) REFERENCES public.automation_rules(id) ON DELETE CASCADE;


--
-- TOC entry 6274 (class 2606 OID 17258)
-- Name: automation_logs automation_logs_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.automation_logs
    ADD CONSTRAINT automation_logs_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6275 (class 2606 OID 17291)
-- Name: automation_rule_settings automation_rule_settings_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.automation_rule_settings
    ADD CONSTRAINT automation_rule_settings_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6271 (class 2606 OID 17239)
-- Name: automation_rules automation_rules_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.automation_rules
    ADD CONSTRAINT automation_rules_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6272 (class 2606 OID 17234)
-- Name: automation_rules automation_rules_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.automation_rules
    ADD CONSTRAINT automation_rules_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6341 (class 2606 OID 18541)
-- Name: bank_accounts bank_accounts_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bank_accounts
    ADD CONSTRAINT bank_accounts_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- TOC entry 6379 (class 2606 OID 19440)
-- Name: brand_accounts brand_accounts_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.brand_accounts
    ADD CONSTRAINT brand_accounts_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6380 (class 2606 OID 19445)
-- Name: brand_accounts brand_accounts_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.brand_accounts
    ADD CONSTRAINT brand_accounts_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- TOC entry 6383 (class 2606 OID 19512)
-- Name: brand_campaigns brand_campaigns_brand_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.brand_campaigns
    ADD CONSTRAINT brand_campaigns_brand_user_id_fkey FOREIGN KEY (brand_user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- TOC entry 6384 (class 2606 OID 19507)
-- Name: brand_campaigns brand_campaigns_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.brand_campaigns
    ADD CONSTRAINT brand_campaigns_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6387 (class 2606 OID 19575)
-- Name: brand_deals brand_deals_brand_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.brand_deals
    ADD CONSTRAINT brand_deals_brand_user_id_fkey FOREIGN KEY (brand_user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- TOC entry 6388 (class 2606 OID 19580)
-- Name: brand_deals brand_deals_creator_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.brand_deals
    ADD CONSTRAINT brand_deals_creator_id_fkey FOREIGN KEY (creator_id) REFERENCES public.creator_profiles(id) ON DELETE CASCADE;


--
-- TOC entry 6389 (class 2606 OID 19570)
-- Name: brand_deals brand_deals_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.brand_deals
    ADD CONSTRAINT brand_deals_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6305 (class 2606 OID 17663)
-- Name: calendar_events calendar_events_contact_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.calendar_events
    ADD CONSTRAINT calendar_events_contact_id_fkey FOREIGN KEY (contact_id) REFERENCES public.contacts(id) ON DELETE SET NULL;


--
-- TOC entry 6306 (class 2606 OID 17653)
-- Name: calendar_events calendar_events_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.calendar_events
    ADD CONSTRAINT calendar_events_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6307 (class 2606 OID 17658)
-- Name: calendar_events calendar_events_lead_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.calendar_events
    ADD CONSTRAINT calendar_events_lead_id_fkey FOREIGN KEY (lead_id) REFERENCES public.leads(id) ON DELETE SET NULL;


--
-- TOC entry 6308 (class 2606 OID 17648)
-- Name: calendar_events calendar_events_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.calendar_events
    ADD CONSTRAINT calendar_events_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6385 (class 2606 OID 19540)
-- Name: campaign_applications campaign_applications_campaign_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.campaign_applications
    ADD CONSTRAINT campaign_applications_campaign_id_fkey FOREIGN KEY (campaign_id) REFERENCES public.brand_campaigns(id) ON DELETE CASCADE;


--
-- TOC entry 6386 (class 2606 OID 19545)
-- Name: campaign_applications campaign_applications_creator_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.campaign_applications
    ADD CONSTRAINT campaign_applications_creator_id_fkey FOREIGN KEY (creator_id) REFERENCES public.creator_profiles(id) ON DELETE CASCADE;


--
-- TOC entry 6338 (class 2606 OID 18516)
-- Name: cashflow_entries cashflow_entries_assigned_to_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cashflow_entries
    ADD CONSTRAINT cashflow_entries_assigned_to_fkey FOREIGN KEY (assigned_to) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6339 (class 2606 OID 18511)
-- Name: cashflow_entries cashflow_entries_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cashflow_entries
    ADD CONSTRAINT cashflow_entries_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6340 (class 2606 OID 18506)
-- Name: cashflow_entries cashflow_entries_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cashflow_entries
    ADD CONSTRAINT cashflow_entries_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6463 (class 2606 OID 20462)
-- Name: client_portal_access client_portal_access_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.client_portal_access
    ADD CONSTRAINT client_portal_access_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- TOC entry 6464 (class 2606 OID 20457)
-- Name: client_portal_access client_portal_access_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.client_portal_access
    ADD CONSTRAINT client_portal_access_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- TOC entry 6369 (class 2606 OID 18929)
-- Name: cms_pages cms_pages_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cms_pages
    ADD CONSTRAINT cms_pages_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6370 (class 2606 OID 18947)
-- Name: cms_posts cms_posts_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cms_posts
    ADD CONSTRAINT cms_posts_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6280 (class 2606 OID 17405)
-- Name: companies companies_owner_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.companies
    ADD CONSTRAINT companies_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6281 (class 2606 OID 17400)
-- Name: companies companies_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.companies
    ADD CONSTRAINT companies_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6282 (class 2606 OID 17434)
-- Name: contacts contacts_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.contacts
    ADD CONSTRAINT contacts_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(id) ON DELETE SET NULL;


--
-- TOC entry 6283 (class 2606 OID 17439)
-- Name: contacts contacts_owner_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.contacts
    ADD CONSTRAINT contacts_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6284 (class 2606 OID 17429)
-- Name: contacts contacts_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.contacts
    ADD CONSTRAINT contacts_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6392 (class 2606 OID 19660)
-- Name: creator_briefs creator_briefs_brand_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.creator_briefs
    ADD CONSTRAINT creator_briefs_brand_user_id_fkey FOREIGN KEY (brand_user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- TOC entry 6393 (class 2606 OID 19670)
-- Name: creator_briefs creator_briefs_campaign_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.creator_briefs
    ADD CONSTRAINT creator_briefs_campaign_id_fkey FOREIGN KEY (campaign_id) REFERENCES public.brand_campaigns(id) ON DELETE SET NULL;


--
-- TOC entry 6394 (class 2606 OID 19665)
-- Name: creator_briefs creator_briefs_creator_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.creator_briefs
    ADD CONSTRAINT creator_briefs_creator_id_fkey FOREIGN KEY (creator_id) REFERENCES public.creator_profiles(id) ON DELETE CASCADE;


--
-- TOC entry 6395 (class 2606 OID 19675)
-- Name: creator_briefs creator_briefs_deal_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.creator_briefs
    ADD CONSTRAINT creator_briefs_deal_id_fkey FOREIGN KEY (deal_id) REFERENCES public.brand_deals(id) ON DELETE SET NULL;


--
-- TOC entry 6396 (class 2606 OID 19655)
-- Name: creator_briefs creator_briefs_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.creator_briefs
    ADD CONSTRAINT creator_briefs_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6381 (class 2606 OID 19475)
-- Name: creator_profiles creator_profiles_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.creator_profiles
    ADD CONSTRAINT creator_profiles_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6382 (class 2606 OID 19470)
-- Name: creator_profiles creator_profiles_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.creator_profiles
    ADD CONSTRAINT creator_profiles_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- TOC entry 6378 (class 2606 OID 19118)
-- Name: creators creators_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.creators
    ADD CONSTRAINT creators_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6397 (class 2606 OID 19703)
-- Name: deal_comments deal_comments_deal_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.deal_comments
    ADD CONSTRAINT deal_comments_deal_id_fkey FOREIGN KEY (deal_id) REFERENCES public.brand_deals(id) ON DELETE CASCADE;


--
-- TOC entry 6398 (class 2606 OID 19708)
-- Name: deal_comments deal_comments_deliverable_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.deal_comments
    ADD CONSTRAINT deal_comments_deliverable_id_fkey FOREIGN KEY (deliverable_id) REFERENCES public.deal_deliverables(id) ON DELETE CASCADE;


--
-- TOC entry 6390 (class 2606 OID 19606)
-- Name: deal_deliverables deal_deliverables_deal_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.deal_deliverables
    ADD CONSTRAINT deal_deliverables_deal_id_fkey FOREIGN KEY (deal_id) REFERENCES public.brand_deals(id) ON DELETE CASCADE;


--
-- TOC entry 6391 (class 2606 OID 19632)
-- Name: deal_invoices deal_invoices_deal_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.deal_invoices
    ADD CONSTRAINT deal_invoices_deal_id_fkey FOREIGN KEY (deal_id) REFERENCES public.brand_deals(id) ON DELETE CASCADE;


--
-- TOC entry 6461 (class 2606 OID 20418)
-- Name: deal_stage_history deal_stage_history_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.deal_stage_history
    ADD CONSTRAINT deal_stage_history_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- TOC entry 6405 (class 2606 OID 19836)
-- Name: edu_batches edu_batches_branch_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.edu_batches
    ADD CONSTRAINT edu_batches_branch_id_fkey FOREIGN KEY (branch_id) REFERENCES public.edu_branches(id) ON DELETE SET NULL;


--
-- TOC entry 6406 (class 2606 OID 19831)
-- Name: edu_batches edu_batches_course_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.edu_batches
    ADD CONSTRAINT edu_batches_course_id_fkey FOREIGN KEY (course_id) REFERENCES public.edu_courses(id) ON DELETE SET NULL;


--
-- TOC entry 6407 (class 2606 OID 19826)
-- Name: edu_batches edu_batches_setup_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.edu_batches
    ADD CONSTRAINT edu_batches_setup_id_fkey FOREIGN KEY (setup_id) REFERENCES public.education_setups(id) ON DELETE CASCADE;


--
-- TOC entry 6408 (class 2606 OID 19821)
-- Name: edu_batches edu_batches_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.edu_batches
    ADD CONSTRAINT edu_batches_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6401 (class 2606 OID 19770)
-- Name: edu_branches edu_branches_setup_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.edu_branches
    ADD CONSTRAINT edu_branches_setup_id_fkey FOREIGN KEY (setup_id) REFERENCES public.education_setups(id) ON DELETE CASCADE;


--
-- TOC entry 6402 (class 2606 OID 19765)
-- Name: edu_branches edu_branches_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.edu_branches
    ADD CONSTRAINT edu_branches_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6403 (class 2606 OID 19799)
-- Name: edu_courses edu_courses_setup_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.edu_courses
    ADD CONSTRAINT edu_courses_setup_id_fkey FOREIGN KEY (setup_id) REFERENCES public.education_setups(id) ON DELETE CASCADE;


--
-- TOC entry 6404 (class 2606 OID 19794)
-- Name: edu_courses edu_courses_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.edu_courses
    ADD CONSTRAINT edu_courses_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6399 (class 2606 OID 19734)
-- Name: education_setups education_setups_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.education_setups
    ADD CONSTRAINT education_setups_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6400 (class 2606 OID 19739)
-- Name: education_setups education_setups_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.education_setups
    ADD CONSTRAINT education_setups_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- TOC entry 6263 (class 2606 OID 16856)
-- Name: followup_sequence_steps followup_sequence_steps_sequence_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.followup_sequence_steps
    ADD CONSTRAINT followup_sequence_steps_sequence_id_fkey FOREIGN KEY (sequence_id) REFERENCES public.followup_sequences(id) ON DELETE CASCADE;


--
-- TOC entry 6261 (class 2606 OID 16835)
-- Name: followup_sequences followup_sequences_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.followup_sequences
    ADD CONSTRAINT followup_sequences_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6262 (class 2606 OID 16830)
-- Name: followup_sequences followup_sequences_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.followup_sequences
    ADD CONSTRAINT followup_sequences_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6264 (class 2606 OID 16902)
-- Name: followup_tasks followup_tasks_assigned_to_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.followup_tasks
    ADD CONSTRAINT followup_tasks_assigned_to_fkey FOREIGN KEY (assigned_to) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6265 (class 2606 OID 16897)
-- Name: followup_tasks followup_tasks_completed_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.followup_tasks
    ADD CONSTRAINT followup_tasks_completed_by_fkey FOREIGN KEY (completed_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6266 (class 2606 OID 16887)
-- Name: followup_tasks followup_tasks_sequence_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.followup_tasks
    ADD CONSTRAINT followup_tasks_sequence_id_fkey FOREIGN KEY (sequence_id) REFERENCES public.followup_sequences(id) ON DELETE SET NULL;


--
-- TOC entry 6267 (class 2606 OID 16892)
-- Name: followup_tasks followup_tasks_step_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.followup_tasks
    ADD CONSTRAINT followup_tasks_step_id_fkey FOREIGN KEY (step_id) REFERENCES public.followup_sequence_steps(id) ON DELETE SET NULL;


--
-- TOC entry 6268 (class 2606 OID 16877)
-- Name: followup_tasks followup_tasks_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.followup_tasks
    ADD CONSTRAINT followup_tasks_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6465 (class 2606 OID 20486)
-- Name: industry_workspaces industry_workspaces_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.industry_workspaces
    ADD CONSTRAINT industry_workspaces_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6462 (class 2606 OID 20437)
-- Name: invoices invoices_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.invoices
    ADD CONSTRAINT invoices_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- TOC entry 6327 (class 2606 OID 17958)
-- Name: it_projects it_projects_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.it_projects
    ADD CONSTRAINT it_projects_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6328 (class 2606 OID 17963)
-- Name: it_projects it_projects_lead_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.it_projects
    ADD CONSTRAINT it_projects_lead_id_fkey FOREIGN KEY (lead_id) REFERENCES public.leads(id) ON DELETE SET NULL;


--
-- TOC entry 6329 (class 2606 OID 17953)
-- Name: it_projects it_projects_owner_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.it_projects
    ADD CONSTRAINT it_projects_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6330 (class 2606 OID 17948)
-- Name: it_projects it_projects_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.it_projects
    ADD CONSTRAINT it_projects_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6466 (class 2606 OID 20530)
-- Name: it_proposals it_proposals_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.it_proposals
    ADD CONSTRAINT it_proposals_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6467 (class 2606 OID 20525)
-- Name: it_proposals it_proposals_owner_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.it_proposals
    ADD CONSTRAINT it_proposals_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6468 (class 2606 OID 20520)
-- Name: it_proposals it_proposals_project_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.it_proposals
    ADD CONSTRAINT it_proposals_project_id_fkey FOREIGN KEY (project_id) REFERENCES public.it_projects(id) ON DELETE SET NULL;


--
-- TOC entry 6469 (class 2606 OID 20515)
-- Name: it_proposals it_proposals_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.it_proposals
    ADD CONSTRAINT it_proposals_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6331 (class 2606 OID 18008)
-- Name: it_tickets it_tickets_assignee_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.it_tickets
    ADD CONSTRAINT it_tickets_assignee_id_fkey FOREIGN KEY (assignee_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6332 (class 2606 OID 18013)
-- Name: it_tickets it_tickets_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.it_tickets
    ADD CONSTRAINT it_tickets_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6333 (class 2606 OID 18003)
-- Name: it_tickets it_tickets_project_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.it_tickets
    ADD CONSTRAINT it_tickets_project_id_fkey FOREIGN KEY (project_id) REFERENCES public.it_projects(id) ON DELETE CASCADE;


--
-- TOC entry 6334 (class 2606 OID 17998)
-- Name: it_tickets it_tickets_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.it_tickets
    ADD CONSTRAINT it_tickets_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6323 (class 2606 OID 17850)
-- Name: landing_events landing_events_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.landing_events
    ADD CONSTRAINT landing_events_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6355 (class 2606 OID 18734)
-- Name: lead_campaigns lead_campaigns_channel_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lead_campaigns
    ADD CONSTRAINT lead_campaigns_channel_id_fkey FOREIGN KEY (channel_id) REFERENCES public.lead_channels(id) ON DELETE SET NULL;


--
-- TOC entry 6356 (class 2606 OID 18729)
-- Name: lead_campaigns lead_campaigns_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lead_campaigns
    ADD CONSTRAINT lead_campaigns_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6353 (class 2606 OID 18688)
-- Name: lead_channels lead_channels_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lead_channels
    ADD CONSTRAINT lead_channels_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6360 (class 2606 OID 18784)
-- Name: lead_conversions lead_conversions_campaign_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lead_conversions
    ADD CONSTRAINT lead_conversions_campaign_id_fkey FOREIGN KEY (campaign_id) REFERENCES public.lead_campaigns(id) ON DELETE SET NULL;


--
-- TOC entry 6361 (class 2606 OID 18779)
-- Name: lead_conversions lead_conversions_channel_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lead_conversions
    ADD CONSTRAINT lead_conversions_channel_id_fkey FOREIGN KEY (channel_id) REFERENCES public.lead_channels(id) ON DELETE SET NULL;


--
-- TOC entry 6362 (class 2606 OID 18789)
-- Name: lead_conversions lead_conversions_lead_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lead_conversions
    ADD CONSTRAINT lead_conversions_lead_id_fkey FOREIGN KEY (lead_id) REFERENCES public.leads(id) ON DELETE SET NULL;


--
-- TOC entry 6363 (class 2606 OID 18774)
-- Name: lead_conversions lead_conversions_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lead_conversions
    ADD CONSTRAINT lead_conversions_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6269 (class 2606 OID 16932)
-- Name: lead_responses lead_responses_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lead_responses
    ADD CONSTRAINT lead_responses_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6270 (class 2606 OID 16922)
-- Name: lead_responses lead_responses_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lead_responses
    ADD CONSTRAINT lead_responses_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6285 (class 2606 OID 18880)
-- Name: leads leads_affiliate_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leads
    ADD CONSTRAINT leads_affiliate_id_fkey FOREIGN KEY (affiliate_id) REFERENCES public.affiliates(id) ON DELETE SET NULL;


--
-- TOC entry 6286 (class 2606 OID 17480)
-- Name: leads leads_assigned_to_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leads
    ADD CONSTRAINT leads_assigned_to_fkey FOREIGN KEY (assigned_to) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6287 (class 2606 OID 17470)
-- Name: leads leads_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leads
    ADD CONSTRAINT leads_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(id) ON DELETE SET NULL;


--
-- TOC entry 6288 (class 2606 OID 17475)
-- Name: leads leads_contact_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leads
    ADD CONSTRAINT leads_contact_id_fkey FOREIGN KEY (contact_id) REFERENCES public.contacts(id) ON DELETE SET NULL;


--
-- TOC entry 6289 (class 2606 OID 17485)
-- Name: leads leads_followup_sequence_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leads
    ADD CONSTRAINT leads_followup_sequence_id_fkey FOREIGN KEY (followup_sequence_id) REFERENCES public.followup_sequences(id) ON DELETE SET NULL;


--
-- TOC entry 6290 (class 2606 OID 17465)
-- Name: leads leads_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leads
    ADD CONSTRAINT leads_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6309 (class 2606 OID 17707)
-- Name: meetings meetings_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.meetings
    ADD CONSTRAINT meetings_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(id) ON DELETE SET NULL;


--
-- TOC entry 6310 (class 2606 OID 17702)
-- Name: meetings meetings_contact_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.meetings
    ADD CONSTRAINT meetings_contact_id_fkey FOREIGN KEY (contact_id) REFERENCES public.contacts(id) ON DELETE SET NULL;


--
-- TOC entry 6311 (class 2606 OID 17692)
-- Name: meetings meetings_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.meetings
    ADD CONSTRAINT meetings_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6312 (class 2606 OID 17697)
-- Name: meetings meetings_lead_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.meetings
    ADD CONSTRAINT meetings_lead_id_fkey FOREIGN KEY (lead_id) REFERENCES public.leads(id) ON DELETE SET NULL;


--
-- TOC entry 6313 (class 2606 OID 17687)
-- Name: meetings meetings_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.meetings
    ADD CONSTRAINT meetings_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6321 (class 2606 OID 17819)
-- Name: notifications notifications_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6322 (class 2606 OID 17814)
-- Name: notifications notifications_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- TOC entry 6365 (class 2606 OID 18858)
-- Name: pack_configs pack_configs_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pack_configs
    ADD CONSTRAINT pack_configs_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6347 (class 2606 OID 18628)
-- Name: pack_documents pack_documents_record_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pack_documents
    ADD CONSTRAINT pack_documents_record_id_fkey FOREIGN KEY (record_id) REFERENCES public.pack_records(id) ON DELETE CASCADE;


--
-- TOC entry 6348 (class 2606 OID 18633)
-- Name: pack_documents pack_documents_uploaded_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pack_documents
    ADD CONSTRAINT pack_documents_uploaded_by_fkey FOREIGN KEY (uploaded_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6349 (class 2606 OID 18875)
-- Name: pack_payments pack_payments_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pack_payments
    ADD CONSTRAINT pack_payments_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6350 (class 2606 OID 18651)
-- Name: pack_payments pack_payments_record_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pack_payments
    ADD CONSTRAINT pack_payments_record_id_fkey FOREIGN KEY (record_id) REFERENCES public.pack_records(id) ON DELETE CASCADE;


--
-- TOC entry 6351 (class 2606 OID 18870)
-- Name: pack_payments pack_payments_submitted_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pack_payments
    ADD CONSTRAINT pack_payments_submitted_by_fkey FOREIGN KEY (submitted_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6345 (class 2606 OID 18604)
-- Name: pack_records pack_records_owner_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pack_records
    ADD CONSTRAINT pack_records_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6346 (class 2606 OID 18599)
-- Name: pack_records pack_records_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pack_records
    ADD CONSTRAINT pack_records_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6342 (class 2606 OID 18572)
-- Name: payment_entries payment_entries_bank_account_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payment_entries
    ADD CONSTRAINT payment_entries_bank_account_id_fkey FOREIGN KEY (bank_account_id) REFERENCES public.bank_accounts(id);


--
-- TOC entry 6343 (class 2606 OID 18577)
-- Name: payment_entries payment_entries_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payment_entries
    ADD CONSTRAINT payment_entries_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- TOC entry 6344 (class 2606 OID 18567)
-- Name: payment_entries payment_entries_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payment_entries
    ADD CONSTRAINT payment_entries_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- TOC entry 6372 (class 2606 OID 19054)
-- Name: payout_accounts payout_accounts_affiliate_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payout_accounts
    ADD CONSTRAINT payout_accounts_affiliate_id_fkey FOREIGN KEY (affiliate_id) REFERENCES public.affiliates(id) ON DELETE SET NULL;


--
-- TOC entry 6373 (class 2606 OID 19044)
-- Name: payout_accounts payout_accounts_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payout_accounts
    ADD CONSTRAINT payout_accounts_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6374 (class 2606 OID 19049)
-- Name: payout_accounts payout_accounts_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payout_accounts
    ADD CONSTRAINT payout_accounts_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- TOC entry 6375 (class 2606 OID 19086)
-- Name: payout_transfers payout_transfers_account_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payout_transfers
    ADD CONSTRAINT payout_transfers_account_id_fkey FOREIGN KEY (account_id) REFERENCES public.payout_accounts(id) ON DELETE CASCADE;


--
-- TOC entry 6376 (class 2606 OID 19091)
-- Name: payout_transfers payout_transfers_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payout_transfers
    ADD CONSTRAINT payout_transfers_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6377 (class 2606 OID 19081)
-- Name: payout_transfers payout_transfers_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payout_transfers
    ADD CONSTRAINT payout_transfers_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6366 (class 2606 OID 18907)
-- Name: proposal_events proposal_events_actor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.proposal_events
    ADD CONSTRAINT proposal_events_actor_id_fkey FOREIGN KEY (actor_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6367 (class 2606 OID 18897)
-- Name: proposal_events proposal_events_proposal_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.proposal_events
    ADD CONSTRAINT proposal_events_proposal_id_fkey FOREIGN KEY (proposal_id) REFERENCES public.proposals(id) ON DELETE CASCADE;


--
-- TOC entry 6368 (class 2606 OID 18902)
-- Name: proposal_events proposal_events_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.proposal_events
    ADD CONSTRAINT proposal_events_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6278 (class 2606 OID 17378)
-- Name: proposal_templates proposal_templates_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.proposal_templates
    ADD CONSTRAINT proposal_templates_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6279 (class 2606 OID 17373)
-- Name: proposal_templates proposal_templates_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.proposal_templates
    ADD CONSTRAINT proposal_templates_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6295 (class 2606 OID 17569)
-- Name: proposals proposals_contact_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.proposals
    ADD CONSTRAINT proposals_contact_id_fkey FOREIGN KEY (contact_id) REFERENCES public.leads(id) ON DELETE SET NULL;


--
-- TOC entry 6296 (class 2606 OID 17564)
-- Name: proposals proposals_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.proposals
    ADD CONSTRAINT proposals_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6297 (class 2606 OID 17559)
-- Name: proposals proposals_lead_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.proposals
    ADD CONSTRAINT proposals_lead_id_fkey FOREIGN KEY (lead_id) REFERENCES public.leads(id) ON DELETE SET NULL;


--
-- TOC entry 6298 (class 2606 OID 17554)
-- Name: proposals proposals_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.proposals
    ADD CONSTRAINT proposals_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6426 (class 2606 OID 19987)
-- Name: re_assignment_rules re_assignment_rules_agent_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_assignment_rules
    ADD CONSTRAINT re_assignment_rules_agent_id_fkey FOREIGN KEY (agent_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6427 (class 2606 OID 19992)
-- Name: re_assignment_rules re_assignment_rules_owner_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_assignment_rules
    ADD CONSTRAINT re_assignment_rules_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6428 (class 2606 OID 19982)
-- Name: re_assignment_rules re_assignment_rules_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_assignment_rules
    ADD CONSTRAINT re_assignment_rules_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6424 (class 2606 OID 19959)
-- Name: re_channel_partners re_channel_partners_owner_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_channel_partners
    ADD CONSTRAINT re_channel_partners_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6425 (class 2606 OID 19954)
-- Name: re_channel_partners re_channel_partners_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_channel_partners
    ADD CONSTRAINT re_channel_partners_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6411 (class 2606 OID 20360)
-- Name: re_clients re_clients_agent_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_clients
    ADD CONSTRAINT re_clients_agent_id_fkey FOREIGN KEY (agent_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6412 (class 2606 OID 20395)
-- Name: re_clients re_clients_channel_partner_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_clients
    ADD CONSTRAINT re_clients_channel_partner_id_fkey FOREIGN KEY (channel_partner_id) REFERENCES public.re_channel_partners(id) ON DELETE SET NULL;


--
-- TOC entry 6413 (class 2606 OID 20390)
-- Name: re_clients re_clients_converted_deal_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_clients
    ADD CONSTRAINT re_clients_converted_deal_id_fkey FOREIGN KEY (converted_deal_id) REFERENCES public.re_deals(id) ON DELETE SET NULL;


--
-- TOC entry 6414 (class 2606 OID 20355)
-- Name: re_clients re_clients_owner_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_clients
    ADD CONSTRAINT re_clients_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6415 (class 2606 OID 20365)
-- Name: re_clients re_clients_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_clients
    ADD CONSTRAINT re_clients_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6451 (class 2606 OID 20265)
-- Name: re_commissions re_commissions_deal_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_commissions
    ADD CONSTRAINT re_commissions_deal_id_fkey FOREIGN KEY (deal_id) REFERENCES public.re_deals(id) ON DELETE CASCADE;


--
-- TOC entry 6452 (class 2606 OID 20275)
-- Name: re_commissions re_commissions_owner_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_commissions
    ADD CONSTRAINT re_commissions_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6453 (class 2606 OID 20270)
-- Name: re_commissions re_commissions_partner_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_commissions
    ADD CONSTRAINT re_commissions_partner_id_fkey FOREIGN KEY (partner_id) REFERENCES public.re_channel_partners(id) ON DELETE CASCADE;


--
-- TOC entry 6454 (class 2606 OID 20260)
-- Name: re_commissions re_commissions_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_commissions
    ADD CONSTRAINT re_commissions_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6416 (class 2606 OID 20400)
-- Name: re_deals re_deals_agent_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_deals
    ADD CONSTRAINT re_deals_agent_id_fkey FOREIGN KEY (agent_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6417 (class 2606 OID 20375)
-- Name: re_deals re_deals_buyer_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_deals
    ADD CONSTRAINT re_deals_buyer_user_id_fkey FOREIGN KEY (buyer_user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6418 (class 2606 OID 20340)
-- Name: re_deals re_deals_channel_partner_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_deals
    ADD CONSTRAINT re_deals_channel_partner_id_fkey FOREIGN KEY (channel_partner_id) REFERENCES public.re_channel_partners(id) ON DELETE SET NULL;


--
-- TOC entry 6419 (class 2606 OID 20350)
-- Name: re_deals re_deals_client_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_deals
    ADD CONSTRAINT re_deals_client_id_fkey FOREIGN KEY (client_id) REFERENCES public.re_clients(id) ON DELETE SET NULL;


--
-- TOC entry 6420 (class 2606 OID 20370)
-- Name: re_deals re_deals_owner_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_deals
    ADD CONSTRAINT re_deals_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6421 (class 2606 OID 20345)
-- Name: re_deals re_deals_project_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_deals
    ADD CONSTRAINT re_deals_project_id_fkey FOREIGN KEY (project_id) REFERENCES public.re_projects(id) ON DELETE SET NULL;


--
-- TOC entry 6422 (class 2606 OID 20380)
-- Name: re_deals re_deals_property_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_deals
    ADD CONSTRAINT re_deals_property_id_fkey FOREIGN KEY (property_id) REFERENCES public.re_properties(id) ON DELETE SET NULL;


--
-- TOC entry 6423 (class 2606 OID 20385)
-- Name: re_deals re_deals_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_deals
    ADD CONSTRAINT re_deals_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6439 (class 2606 OID 20147)
-- Name: re_documents re_documents_deal_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_documents
    ADD CONSTRAINT re_documents_deal_id_fkey FOREIGN KEY (deal_id) REFERENCES public.re_deals(id) ON DELETE CASCADE;


--
-- TOC entry 6440 (class 2606 OID 20142)
-- Name: re_documents re_documents_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_documents
    ADD CONSTRAINT re_documents_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6441 (class 2606 OID 20152)
-- Name: re_documents re_documents_uploaded_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_documents
    ADD CONSTRAINT re_documents_uploaded_by_fkey FOREIGN KEY (uploaded_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6442 (class 2606 OID 20157)
-- Name: re_documents re_documents_verified_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_documents
    ADD CONSTRAINT re_documents_verified_by_fkey FOREIGN KEY (verified_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6432 (class 2606 OID 20063)
-- Name: re_followups re_followups_client_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_followups
    ADD CONSTRAINT re_followups_client_id_fkey FOREIGN KEY (client_id) REFERENCES public.re_clients(id) ON DELETE CASCADE;


--
-- TOC entry 6433 (class 2606 OID 20068)
-- Name: re_followups re_followups_owner_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_followups
    ADD CONSTRAINT re_followups_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6434 (class 2606 OID 20058)
-- Name: re_followups re_followups_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_followups
    ADD CONSTRAINT re_followups_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6447 (class 2606 OID 20231)
-- Name: re_loans re_loans_client_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_loans
    ADD CONSTRAINT re_loans_client_id_fkey FOREIGN KEY (client_id) REFERENCES public.re_clients(id) ON DELETE SET NULL;


--
-- TOC entry 6448 (class 2606 OID 20226)
-- Name: re_loans re_loans_deal_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_loans
    ADD CONSTRAINT re_loans_deal_id_fkey FOREIGN KEY (deal_id) REFERENCES public.re_deals(id) ON DELETE CASCADE;


--
-- TOC entry 6449 (class 2606 OID 20236)
-- Name: re_loans re_loans_owner_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_loans
    ADD CONSTRAINT re_loans_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6450 (class 2606 OID 20221)
-- Name: re_loans re_loans_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_loans
    ADD CONSTRAINT re_loans_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6443 (class 2606 OID 20191)
-- Name: re_negotiations re_negotiations_approved_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_negotiations
    ADD CONSTRAINT re_negotiations_approved_by_fkey FOREIGN KEY (approved_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6444 (class 2606 OID 20186)
-- Name: re_negotiations re_negotiations_deal_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_negotiations
    ADD CONSTRAINT re_negotiations_deal_id_fkey FOREIGN KEY (deal_id) REFERENCES public.re_deals(id) ON DELETE CASCADE;


--
-- TOC entry 6445 (class 2606 OID 20196)
-- Name: re_negotiations re_negotiations_owner_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_negotiations
    ADD CONSTRAINT re_negotiations_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6446 (class 2606 OID 20181)
-- Name: re_negotiations re_negotiations_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_negotiations
    ADD CONSTRAINT re_negotiations_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6435 (class 2606 OID 20109)
-- Name: re_payment_schedule re_payment_schedule_confirmed_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_payment_schedule
    ADD CONSTRAINT re_payment_schedule_confirmed_by_fkey FOREIGN KEY (confirmed_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6436 (class 2606 OID 20104)
-- Name: re_payment_schedule re_payment_schedule_deal_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_payment_schedule
    ADD CONSTRAINT re_payment_schedule_deal_id_fkey FOREIGN KEY (deal_id) REFERENCES public.re_deals(id) ON DELETE CASCADE;


--
-- TOC entry 6437 (class 2606 OID 20114)
-- Name: re_payment_schedule re_payment_schedule_owner_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_payment_schedule
    ADD CONSTRAINT re_payment_schedule_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6438 (class 2606 OID 20099)
-- Name: re_payment_schedule re_payment_schedule_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_payment_schedule
    ADD CONSTRAINT re_payment_schedule_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6409 (class 2606 OID 19867)
-- Name: re_projects re_projects_owner_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_projects
    ADD CONSTRAINT re_projects_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6410 (class 2606 OID 19862)
-- Name: re_projects re_projects_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_projects
    ADD CONSTRAINT re_projects_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6429 (class 2606 OID 20026)
-- Name: re_properties re_properties_owner_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_properties
    ADD CONSTRAINT re_properties_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6430 (class 2606 OID 20021)
-- Name: re_properties re_properties_project_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_properties
    ADD CONSTRAINT re_properties_project_id_fkey FOREIGN KEY (project_id) REFERENCES public.re_projects(id) ON DELETE SET NULL;


--
-- TOC entry 6431 (class 2606 OID 20016)
-- Name: re_properties re_properties_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_properties
    ADD CONSTRAINT re_properties_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6455 (class 2606 OID 20305)
-- Name: re_site_visits re_site_visits_client_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_site_visits
    ADD CONSTRAINT re_site_visits_client_id_fkey FOREIGN KEY (client_id) REFERENCES public.re_clients(id) ON DELETE SET NULL;


--
-- TOC entry 6456 (class 2606 OID 20320)
-- Name: re_site_visits re_site_visits_deal_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_site_visits
    ADD CONSTRAINT re_site_visits_deal_id_fkey FOREIGN KEY (deal_id) REFERENCES public.re_deals(id) ON DELETE SET NULL;


--
-- TOC entry 6457 (class 2606 OID 20325)
-- Name: re_site_visits re_site_visits_owner_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_site_visits
    ADD CONSTRAINT re_site_visits_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6458 (class 2606 OID 20315)
-- Name: re_site_visits re_site_visits_project_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_site_visits
    ADD CONSTRAINT re_site_visits_project_id_fkey FOREIGN KEY (project_id) REFERENCES public.re_projects(id) ON DELETE SET NULL;


--
-- TOC entry 6459 (class 2606 OID 20310)
-- Name: re_site_visits re_site_visits_property_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_site_visits
    ADD CONSTRAINT re_site_visits_property_id_fkey FOREIGN KEY (property_id) REFERENCES public.re_properties(id) ON DELETE SET NULL;


--
-- TOC entry 6460 (class 2606 OID 20300)
-- Name: re_site_visits re_site_visits_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.re_site_visits
    ADD CONSTRAINT re_site_visits_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6335 (class 2606 OID 18059)
-- Name: role_change_history role_change_history_actor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.role_change_history
    ADD CONSTRAINT role_change_history_actor_id_fkey FOREIGN KEY (actor_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6336 (class 2606 OID 18049)
-- Name: role_change_history role_change_history_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.role_change_history
    ADD CONSTRAINT role_change_history_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6337 (class 2606 OID 18054)
-- Name: role_change_history role_change_history_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.role_change_history
    ADD CONSTRAINT role_change_history_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- TOC entry 6316 (class 2606 OID 17754)
-- Name: task_attachments task_attachments_task_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.task_attachments
    ADD CONSTRAINT task_attachments_task_id_fkey FOREIGN KEY (task_id) REFERENCES public.tasks(id) ON DELETE CASCADE;


--
-- TOC entry 6317 (class 2606 OID 17759)
-- Name: task_attachments task_attachments_uploaded_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.task_attachments
    ADD CONSTRAINT task_attachments_uploaded_by_fkey FOREIGN KEY (uploaded_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6299 (class 2606 OID 17602)
-- Name: tasks tasks_assigned_to_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tasks
    ADD CONSTRAINT tasks_assigned_to_fkey FOREIGN KEY (assigned_to) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6300 (class 2606 OID 17622)
-- Name: tasks tasks_company_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tasks
    ADD CONSTRAINT tasks_company_id_fkey FOREIGN KEY (company_id) REFERENCES public.companies(id) ON DELETE SET NULL;


--
-- TOC entry 6301 (class 2606 OID 17617)
-- Name: tasks tasks_contact_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tasks
    ADD CONSTRAINT tasks_contact_id_fkey FOREIGN KEY (contact_id) REFERENCES public.contacts(id) ON DELETE SET NULL;


--
-- TOC entry 6302 (class 2606 OID 17607)
-- Name: tasks tasks_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tasks
    ADD CONSTRAINT tasks_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6303 (class 2606 OID 17612)
-- Name: tasks tasks_lead_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tasks
    ADD CONSTRAINT tasks_lead_id_fkey FOREIGN KEY (lead_id) REFERENCES public.leads(id) ON DELETE SET NULL;


--
-- TOC entry 6304 (class 2606 OID 17597)
-- Name: tasks tasks_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tasks
    ADD CONSTRAINT tasks_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6324 (class 2606 OID 17909)
-- Name: tenant_industries tenant_industries_granted_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenant_industries
    ADD CONSTRAINT tenant_industries_granted_by_fkey FOREIGN KEY (granted_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6325 (class 2606 OID 17904)
-- Name: tenant_industries tenant_industries_industry_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenant_industries
    ADD CONSTRAINT tenant_industries_industry_id_fkey FOREIGN KEY (industry_id) REFERENCES public.industries(id) ON DELETE CASCADE;


--
-- TOC entry 6326 (class 2606 OID 17899)
-- Name: tenant_industries tenant_industries_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenant_industries
    ADD CONSTRAINT tenant_industries_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6260 (class 2606 OID 16808)
-- Name: tenant_stages tenant_stages_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenant_stages
    ADD CONSTRAINT tenant_stages_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6256 (class 2606 OID 16949)
-- Name: tenants tenants_default_assignee_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenants
    ADD CONSTRAINT tenants_default_assignee_id_fkey FOREIGN KEY (default_assignee_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6257 (class 2606 OID 16944)
-- Name: tenants tenants_default_followup_sequence_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tenants
    ADD CONSTRAINT tenants_default_followup_sequence_id_fkey FOREIGN KEY (default_followup_sequence_id) REFERENCES public.followup_sequences(id) ON DELETE SET NULL;


--
-- TOC entry 6318 (class 2606 OID 17784)
-- Name: ticket_attachments ticket_attachments_message_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ticket_attachments
    ADD CONSTRAINT ticket_attachments_message_id_fkey FOREIGN KEY (message_id) REFERENCES public.ticket_messages(id) ON DELETE CASCADE;


--
-- TOC entry 6319 (class 2606 OID 17779)
-- Name: ticket_attachments ticket_attachments_ticket_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ticket_attachments
    ADD CONSTRAINT ticket_attachments_ticket_id_fkey FOREIGN KEY (ticket_id) REFERENCES public.tickets(id) ON DELETE CASCADE;


--
-- TOC entry 6320 (class 2606 OID 17789)
-- Name: ticket_attachments ticket_attachments_uploaded_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ticket_attachments
    ADD CONSTRAINT ticket_attachments_uploaded_by_fkey FOREIGN KEY (uploaded_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6314 (class 2606 OID 17734)
-- Name: ticket_messages ticket_messages_sender_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ticket_messages
    ADD CONSTRAINT ticket_messages_sender_id_fkey FOREIGN KEY (sender_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6315 (class 2606 OID 17729)
-- Name: ticket_messages ticket_messages_ticket_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ticket_messages
    ADD CONSTRAINT ticket_messages_ticket_id_fkey FOREIGN KEY (ticket_id) REFERENCES public.tickets(id) ON DELETE CASCADE;


--
-- TOC entry 6291 (class 2606 OID 17523)
-- Name: tickets tickets_assigned_to_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tickets
    ADD CONSTRAINT tickets_assigned_to_fkey FOREIGN KEY (assigned_to) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6292 (class 2606 OID 17528)
-- Name: tickets tickets_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tickets
    ADD CONSTRAINT tickets_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6293 (class 2606 OID 17518)
-- Name: tickets tickets_requester_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tickets
    ADD CONSTRAINT tickets_requester_id_fkey FOREIGN KEY (requester_id) REFERENCES public.contacts(id) ON DELETE SET NULL;


--
-- TOC entry 6294 (class 2606 OID 17513)
-- Name: tickets tickets_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tickets
    ADD CONSTRAINT tickets_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6255 (class 2606 OID 20494)
-- Name: users users_manager_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_manager_id_fkey FOREIGN KEY (manager_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6475 (class 2606 OID 20636)
-- Name: verification_checks verification_checks_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.verification_checks
    ADD CONSTRAINT verification_checks_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6476 (class 2606 OID 20641)
-- Name: verification_checks verification_checks_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.verification_checks
    ADD CONSTRAINT verification_checks_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6477 (class 2606 OID 20646)
-- Name: verification_checks verification_checks_wallet_txn_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.verification_checks
    ADD CONSTRAINT verification_checks_wallet_txn_id_fkey FOREIGN KEY (wallet_txn_id) REFERENCES public.wallet_transactions(id) ON DELETE SET NULL;


--
-- TOC entry 6352 (class 2606 OID 18668)
-- Name: verifications verifications_record_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.verifications
    ADD CONSTRAINT verifications_record_id_fkey FOREIGN KEY (record_id) REFERENCES public.pack_records(id) ON DELETE CASCADE;


--
-- TOC entry 6472 (class 2606 OID 20597)
-- Name: wallet_transactions wallet_transactions_from_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wallet_transactions
    ADD CONSTRAINT wallet_transactions_from_user_id_fkey FOREIGN KEY (from_user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6473 (class 2606 OID 20592)
-- Name: wallet_transactions wallet_transactions_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wallet_transactions
    ADD CONSTRAINT wallet_transactions_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6474 (class 2606 OID 20602)
-- Name: wallet_transactions wallet_transactions_to_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wallet_transactions
    ADD CONSTRAINT wallet_transactions_to_user_id_fkey FOREIGN KEY (to_user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- TOC entry 6470 (class 2606 OID 20568)
-- Name: wallets wallets_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wallets
    ADD CONSTRAINT wallets_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6471 (class 2606 OID 20563)
-- Name: wallets wallets_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.wallets
    ADD CONSTRAINT wallets_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- TOC entry 6259 (class 2606 OID 16693)
-- Name: webhook_events webhook_events_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.webhook_events
    ADD CONSTRAINT webhook_events_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6258 (class 2606 OID 16671)
-- Name: webhook_retry_settings webhook_retry_settings_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.webhook_retry_settings
    ADD CONSTRAINT webhook_retry_settings_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- TOC entry 6371 (class 2606 OID 19017)
-- Name: workspace_template_library workspace_template_library_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.workspace_template_library
    ADD CONSTRAINT workspace_template_library_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE SET NULL;


-- Completed on 2026-10-13 16:35:33

--
-- PostgreSQL database dump complete
--

\unrestrict mcTzw6srEUcGc16tvVvoFPQGclS0RDUAwc17NRsFHkCGG1G5nbIhjJOsGKyRTnd

