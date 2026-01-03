package com.financialrag.auth.entity;

import java.util.Set;

public enum Role {
    USER(Set.of(
            Permission.PORTFOLIO_READ, Permission.PORTFOLIO_WRITE,
            Permission.WATCHLIST_READ, Permission.WATCHLIST_WRITE,
            Permission.DOCUMENT_READ, Permission.DOCUMENT_WRITE,
            Permission.QUERY_READ, Permission.QUERY_WRITE
    )),
    ANALYST(Set.of(
            Permission.PORTFOLIO_READ, Permission.PORTFOLIO_WRITE,
            Permission.WATCHLIST_READ, Permission.WATCHLIST_WRITE,
            Permission.DOCUMENT_READ, Permission.DOCUMENT_WRITE, Permission.DOCUMENT_DELETE,
            Permission.QUERY_READ, Permission.QUERY_WRITE, Permission.QUERY_DELETE,
            Permission.ANALYTICS_READ, Permission.ANALYTICS_EXPORT,
            Permission.REPORT_GENERATE
    )),
    ADMIN(Set.of(Permission.values()));

    private final Set<Permission> permissions;

    Role(Set<Permission> permissions) {
        this.permissions = permissions;
    }

    public Set<Permission> getPermissions() {
        return permissions;
    }
}